// Cognii live server: families, memories, reactions, realtime.
// Two ways to run, same routes:
//   Local  (npm start): state in data/db.json, media in data/media, live updates over Socket.IO.
//   Cloud  (Vercel):    set COGNII_STORE_URL + COGNII_STORE_KEY. State and media live in
//                       Supabase, phones upload straight to storage, and live updates come from a 1 s poll,
//                       because a serverless function has no disk and no open sockets.
const express = require('express');
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const QR = require('qrcode');

const PORT = process.env.PORT || 3000;
const CLOUD = !!process.env.COGNII_STORE_URL;
const DATA = process.env.DATA_DIR || path.join(__dirname, 'data');
const MEDIA = path.join(DATA, 'media');
const DBF = path.join(DATA, 'db.json');
let db = { families: {} };
if (!CLOUD) {
  fs.mkdirSync(MEDIA, { recursive: true });
  try { db = JSON.parse(fs.readFileSync(DBF, 'utf8')); } catch {}
}
let saveT;
const save = () => { clearTimeout(saveT); saveT = setTimeout(() => fs.writeFile(DBF, JSON.stringify(db), () => {}), 150); };

const rid = (n = 10) => crypto.randomBytes(16).toString('base64url').slice(0, n);
const randCode = () => { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; return Array.from({ length: 6 }, () => A[crypto.randomInt(A.length)]).join(''); };
const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/heic': 'heic', 'image/gif': 'gif',
  'video/mp4': 'mp4', 'video/quicktime': 'mov', 'video/webm': 'webm' };
const extOf = (mime) => EXT[(mime || '').split(';')[0].trim()] || 'bin';
const clean = (s, n = 80) => String(s ?? '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, n);

const app = express();
const server = http.createServer(app);
const io = CLOUD ? null : new (require('socket.io').Server)(server, { maxHttpBufferSize: 1e6 });

app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'] }));
const raw = express.raw({ type: () => true, limit: '400mb' });

/* ---------- store: local files or Supabase ---------- */
const OFFLINE_MS = 12000;      // cloud: the parent's screen counts as off after 12 s without a check-in
const META = new WeakMap();    // cloud: family object -> { rev, seen }
const online = {};             // local: code -> Set of parent socket ids
async function edge(body) {
  const r = await fetch(process.env.COGNII_STORE_URL, { method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-cognii-key': process.env.COGNII_STORE_KEY || '' }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`store ${r.status}: ${j.error || ''}`);
  return j;
}
const store = CLOUD ? {
  async get(code, touch) {
    const { row } = await edge({ op: 'get', code, touch: !!touch }); if (!row) return null;
    META.set(row.data, { rev: row.rev, seen: row.parent_seen ? Date.parse(row.parent_seen) : 0 });
    return row.data;
  },
  async create(f) { const r = await edge({ op: 'create', code: f.code, data: f }); if (r.ok) META.set(f, { rev: 1, seen: 0 }); return r.ok; },
  // Saves the family and queues the event for the polling phones. False = someone else wrote first; re-read and redo.
  async put(f, event) {
    if (event) { f.seq = (f.seq || 0) + 1; f.events = [...(f.events || []), { ...event, seq: f.seq }].slice(-40); }
    const meta = META.get(f); const r = await edge({ op: 'put', code: f.code, rev: meta.rev, data: f });
    if (r.ok) meta.rev++; return r.ok;
  },
  async del(urls) { const names = urls.filter(Boolean).map((u) => path.basename(u)); if (names.length) await edge({ op: 'del', names }).catch((e) => console.error(e)); },
} : {
  async get(code) { return db.families[code] || null; },
  async create(f) { if (db.families[f.code]) return false; db.families[f.code] = f; save(); return true; },
  async put(f, event) { save(); io.to(f.code).emit('family', view(f)); if (event) io.to(f.code).emit('event', event); return true; },
  async del(urls) { for (const u of urls) { try { fs.unlinkSync(path.join(MEDIA, path.basename(u))); } catch {} } },
};

function dayKey(d) { const x = new Date(d); return `${x.getFullYear()}-${x.getMonth()}-${x.getDate()}`; }
function streak(f) {
  const days = new Set(f.memories.map((m) => dayKey(m.sentAt)));
  let n = 0; const d = new Date();
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1); // streak survives until tonight
  while (days.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
  return { days: n, sharedToday: days.has(dayKey(new Date())) };
}
function view(f) {
  const { events, seq, pOn, ...rest } = f;
  const parentOnline = CLOUD ? !!pOn && Date.now() - (META.get(f)?.seen || 0) < OFFLINE_MS : (online[f.code]?.size || 0) > 0;
  return { ...rest, streak: streak(f), parentOnline };
}
const NOFAM = 'No family with that code. Check the 6 letters and try again.';
// Express 4 does not catch errors from async handlers; this does.
const h = (fn) => (req, res) => fn(req, res).catch((e) => { console.error(e); if (!res.headersSent) res.status(500).json({ error: 'Something went wrong. Try again.' }); });
// Reads the family, lets fn change it, saves, answers. fn returns { event, body } or nothing if it already answered
// with an error. In the cloud a lost write race re-reads and re-runs fn, so fn must not have side effects of its own.
// body may be a function: it runs once, after the write has won and before the answer goes out. File deletes live
// there, because on Vercel work started after the answer is not guaranteed to finish.
async function change(req, res, fn) {
  const code = (req.params.code || '').toUpperCase();
  for (let i = 0; i < 6; i++) {
    const f = await store.get(code);
    if (!f) return void res.status(404).json({ error: NOFAM });
    const out = await fn(f); if (!out) return;
    if (await store.put(f, out.event || null)) return void res.json(typeof out.body === 'function' ? await out.body(f) : out.body);
  }
  res.status(503).json({ error: 'Cognii is busy. Try again.' });
}
function writeMedia(buf, mime) {
  const name = `${rid(14)}.${extOf(mime)}`;
  fs.writeFileSync(path.join(MEDIA, name), buf);
  return `/media/${name}`;
}
// The photo, video or clip of a request. Local: the raw body. Cloud: the phone already put the file in storage
// (see /api/upload-url) and sends { file, mime }.
function mediaOf(req) {
  if (!CLOUD && Buffer.isBuffer(req.body) && req.body.length) {
    const mime = req.get('content-type') || 'application/octet-stream';
    return { url: writeMedia(req.body, mime), mime };
  }
  const b = req.body || {};
  if (CLOUD && typeof b.file === 'string' && /^[\w-]{14}\.[a-z0-9]{2,5}$/.test(b.file)) return { url: `/media/${b.file}`, mime: clean(b.mime, 60) || 'application/octet-stream' };
  return null;
}

/* ---------- media ---------- */
if (CLOUD) {
  // Phones upload straight to storage with a one-time signed link, so big videos never pass through this function.
  app.post('/api/upload-url', h(async (req, res) => {
    const file = `${rid(14)}.${extOf(req.body && req.body.mime)}`;
    const { url } = await edge({ op: 'sign', name: file });
    res.json({ file, url });
  }));
  // The bucket is private: each view gets a 1-hour link, and a deleted file answers 404 straight away.
  app.get('/media/:name', h(async (req, res) => {
    if (!/^[\w-]{14}\.[a-z0-9]{2,5}$/.test(req.params.name)) return res.status(404).end();
    const { url } = await edge({ op: 'read', name: req.params.name });
    if (!url) return res.status(404).end();
    res.set('Cache-Control', 'private, max-age=300').redirect(302, url);
  }));
  // The page still asks for the Socket.IO script; with it absent the app polls instead.
  app.get('/socket.io/socket.io.js', (req, res) => res.type('application/javascript').send('/* Cognii cloud: live updates by polling */'));
} else {
  app.use('/media', express.static(MEDIA, { maxAge: '7d' }));
}

// --- families ---
app.post('/api/families', h(async (req, res) => {
  const b = req.body || {};
  if (!b.consent) return res.status(400).json({ error: 'Consent is needed before Cognii can record reactions.' });
  const me = { id: rid(), name: clean(b.memberName, 40) || 'Me', relation: clean(b.relation, 30) || 'Family', avatar: null, joinedAt: Date.now() };
  const f = {
    code: '', createdAt: Date.now(),
    parent: { name: clean(b.parentName, 40) || 'Dad', callName: clean(b.callName, 30) || 'Dad', memory: clean(b.memory, 40), loves: (b.loves || []).map((x) => clean(x, 30)).slice(0, 12), avatar: null },
    goal: clean(b.goal, 20) || 'daily',
    consent: { by: me.name, onBehalf: !!b.onBehalf, at: Date.now() },
    paused: false, members: [me], memories: [], reactions: [],
  };
  for (let i = 0; i < 8; i++) { f.code = randCode(); if (await store.create(f)) return res.json({ code: f.code, memberId: me.id, family: view(f) }); }
  res.status(503).json({ error: 'Could not make a family code. Try again.' });
}));
app.get('/api/families/:code', h(async (req, res) => {
  const f = await store.get((req.params.code || '').toUpperCase());
  if (!f) return res.status(404).json({ error: NOFAM });
  res.json(view(f));
}));
// Cloud live updates: phones ask once a second. Also keeps "the parent's screen is on" honest.
app.get('/api/families/:code/poll', h(async (req, res) => {
  const code = (req.params.code || '').toUpperCase(); const parent = req.query.role === 'parent';
  let f = await store.get(code, parent);
  if (!f) return res.status(404).json({ error: NOFAM });
  if (CLOUD) {
    const fresh = Date.now() - META.get(f).seen < OFFLINE_MS;
    // A parent page's first poll (seq < 0) cannot be mid-watch: a reload left the memory on "Watching now", so put it back.
    const stuck = parent && !(Number(req.query.seq) >= 0) && f.memories.some((m) => m.status === 'watching');
    if (parent && (!f.pOn || stuck)) {
      const was = f.pOn; f.pOn = true;
      if (stuck) f.memories.forEach((m) => { if (m.status === 'watching') m.status = 'unseen'; });
      if (!(await store.put(f, was ? null : { type: 'parent:online' }))) f = await store.get(code);
    }
    else if (!parent && f.pOn && !fresh) {
      // Screen went away mid-watch with no reaction: put it back in the queue so it isn't stuck on "Watching now".
      f.pOn = false; f.memories.forEach((m) => { if (m.status === 'watching') m.status = 'unseen'; });
      if (!(await store.put(f, { type: 'parent:offline' }))) f = await store.get(code);
    }
  }
  const since = Number(req.query.seq);
  res.set('Cache-Control', 'no-store').json({ family: view(f), rev: META.get(f)?.rev || 0, seq: f.seq || 0,
    events: since >= 0 ? (f.events || []).filter((e) => e.seq > since) : [] });
}));
app.post('/api/families/:code/members', h((req, res) => {
  const me = { id: rid(), name: clean(req.body.name, 40) || 'Family', relation: clean(req.body.relation, 30) || 'Family', avatar: null, joinedAt: Date.now() };
  return change(req, res, (f) => { f.members.push(me); return { event: { type: 'member:new', name: me.name }, body: (f) => ({ memberId: me.id, family: view(f) }) }; });
}));
app.post('/api/families/:code/members/:mid/avatar', raw, h((req, res) => {
  let up;
  return change(req, res, (f) => {
    const m = f.members.find((x) => x.id === req.params.mid); if (!m) return void res.status(404).json({ error: 'Member not found' });
    up = up || mediaOf(req); if (!up) return void res.status(400).json({ error: 'The photo did not arrive. Try again.' });
    m.avatar = up.url; return { body: { avatar: m.avatar } };
  });
}));
app.post('/api/families/:code/paused', h((req, res) => change(req, res, (f) => {
  f.paused = !!req.body.paused; return { event: { type: 'paused', paused: f.paused }, body: view };
})));

// What the parent loves: asked later, in context, never required. Feeds the "today's idea" prompts.
app.post('/api/families/:code/loves', h((req, res) => change(req, res, (f) => {
  f.parent.loves = (Array.isArray(req.body.loves) ? req.body.loves : []).map((x) => clean(x, 30)).filter(Boolean).slice(0, 12);
  return { body: view };
})));

// --- memories ---
app.post('/api/families/:code/memories', raw, h((req, res) => {
  let up, m;
  return change(req, res, (f) => {
    const from = f.members.find((x) => x.id === req.query.memberId);
    if (!from) return void res.status(403).json({ error: 'Join the family first.' });
    up = up || mediaOf(req); if (!up) return void res.status(400).json({ error: 'The photo or video did not arrive. Try sending again.' });
    m = m || { id: rid(), from: from.id, kind: up.mime.startsWith('video') ? 'video' : 'photo', url: up.url, mime: up.mime,
      caption: clean(req.query.caption, 120), sentAt: Date.now(), status: 'unseen', hidden: false };
    f.memories.push(m);
    return { event: { type: 'memory:new', memoryId: m.id, from: from.name }, body: m };
  });
}));
app.post('/api/families/:code/memories/:id/status', h((req, res) => change(req, res, (f) => {
  const m = f.memories.find((x) => x.id === req.params.id); if (!m) return void res.status(404).json({ error: 'Memory not found' });
  const s = req.body.status;
  if (s === 'watching' && m.status !== 'reacted') m.status = 'watching';
  else if (s === 'seen' && m.status !== 'reacted') m.status = 'seen';
  else if (s === 'unseen' && m.status === 'watching') m.status = 'unseen';
  else if (s === 'hidden') m.hidden = !!req.body.hidden;
  m.lastWatched = Date.now();
  // The answer carries the pause switch, so the parent's screen never starts the camera on stale news.
  return { event: { type: 'memory:' + s, memoryId: m.id }, body: (f) => ({ ...m, paused: !!f.paused }) };
})));
app.post('/api/families/:code/memories/:id/reactions', raw, h(async (req, res) => {
  let up, r, drop = false;
  await change(req, res, (f) => {
    const m = f.memories.find((x) => x.id === req.params.id); if (!m) return void res.status(404).json({ error: 'Memory not found' });
    up = up || mediaOf(req); if (!up) return void res.status(400).json({ error: 'Empty clip' });
    // Recording is paused: a clip that still arrives (the pause reached the screen late) is thrown away, not kept.
    drop = !!f.paused;
    if (drop) { if (m.status !== 'reacted') m.status = 'seen'; return { event: { type: 'memory:seen', memoryId: m.id }, body: async () => { await store.del([up.url]); return { discarded: true }; } }; }
    r = r || { id: rid(), memoryId: m.id, url: up.url, mime: up.mime, len: Math.max(1, Math.round(+req.query.len || 0)), at: Date.now() };
    f.reactions.push(r); m.status = 'reacted';
    return { event: { type: 'reaction:new', reactionId: r.id, memoryId: m.id }, body: r };
  });
}));
app.delete('/api/families/:code/reactions/:id', h(async (req, res) => {
  let gone;
  await change(req, res, (f) => {
    const r = f.reactions.find((x) => x.id === req.params.id); if (!r) return void res.status(404).json({ error: 'Clip not found' });
    gone = r.url;
    f.reactions = f.reactions.filter((x) => x.id !== r.id);
    const m = f.memories.find((x) => x.id === r.memoryId);
    if (m && !f.reactions.some((x) => x.memoryId === m.id)) m.status = 'seen';
    return { event: { type: 'reaction:deleted' }, body: async () => { await store.del([gone]); return { ok: true }; } };
  });
}));

// Hackathon only: wipe this family's memories and clips (files too) so the demo can start clean. Members and consent stay.
app.post('/api/families/:code/reset', h(async (req, res) => {
  let gone = [];
  await change(req, res, (f) => {
    gone = [...f.memories, ...f.reactions].map((x) => x.url);
    f.memories = []; f.reactions = []; f.paused = false;
    return { event: { type: 'reset' }, body: async () => { await store.del(gone); return { ok: true }; } };
  });
}));

app.get('/api/qr', h(async (req, res) => {
  const svg = await QR.toString(String(req.query.text || '').slice(0, 300), { type: 'svg', margin: 1, color: { dark: '#1C2024', light: '#FFFFFF' } });
  res.type('image/svg+xml').send(svg);
}));

// --- realtime (local only; the cloud polls) ---
if (io) io.on('connection', (socket) => {
  socket.on('join', ({ code, role } = {}) => {
    code = String(code || '').toUpperCase();
    const f = db.families[code]; if (!f) return socket.emit('gone');
    socket.join(code); socket.data = { code, role };
    if (role === 'parent') { (online[code] ||= new Set()).add(socket.id); store.put(f, { type: 'parent:online' }); }
    else socket.emit('family', view(f));
  });
  socket.on('disconnect', () => {
    const { code, role } = socket.data || {};
    if (role === 'parent' && online[code]) {
      online[code].delete(socket.id);
      const f = db.families[code]; if (!f) return;
      // Screen went away mid-watch with no reaction: put it back in the queue so it isn't stuck on "Watching now".
      if (!online[code].size) f.memories.forEach((m) => { if (m.status === 'watching') m.status = 'unseen'; });
      store.put(f, online[code].size ? null : { type: 'parent:offline' });
    }
  });
});

module.exports = app; // Vercel loads the app from api/index.js; it never listens there
if (require.main === module) server.listen(PORT, () => console.log(`Cognii is running at http://localhost:${PORT}\nPhones need an https link: run "npm run share" in a second terminal.`));
