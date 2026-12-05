// Cognii live server: families, memories, reactions, realtime.
// Run: npm start  →  http://localhost:3000   (phones need https: npm run share)
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const QR = require('qrcode');

const PORT = process.env.PORT || 3000;
const DATA = process.env.DATA_DIR || path.join(__dirname, 'data');
const MEDIA = path.join(DATA, 'media');
fs.mkdirSync(MEDIA, { recursive: true });
const DBF = path.join(DATA, 'db.json');
let db = { families: {} };
try { db = JSON.parse(fs.readFileSync(DBF, 'utf8')); } catch {}
let saveT;
const save = () => { clearTimeout(saveT); saveT = setTimeout(() => fs.writeFile(DBF, JSON.stringify(db), () => {}), 150); };

const rid = (n = 10) => crypto.randomBytes(16).toString('base64url').slice(0, n);
const newCode = () => {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let c;
  do { c = Array.from({ length: 6 }, () => A[crypto.randomInt(A.length)]).join(''); } while (db.families[c]);
  return c;
};
const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/heic': 'heic', 'image/gif': 'gif',
  'video/mp4': 'mp4', 'video/quicktime': 'mov', 'video/webm': 'webm' };
const extOf = (mime) => EXT[(mime || '').split(';')[0].trim()] || 'bin';
const clean = (s, n = 80) => String(s ?? '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, n);

const app = express();
const server = http.createServer(app);
const io = new Server(server, { maxHttpBufferSize: 1e6 });

app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'] }));
app.use('/media', express.static(MEDIA, { maxAge: '7d' }));
const raw = express.raw({ type: () => true, limit: '400mb' });

function fam(req, res) {
  const f = db.families[(req.params.code || '').toUpperCase()];
  if (!f) { res.status(404).json({ error: 'No family with that code. Check the 6 letters and try again.' }); return null; }
  return f;
}
function dayKey(d) { const x = new Date(d); return `${x.getFullYear()}-${x.getMonth()}-${x.getDate()}`; }
function streak(f) {
  const days = new Set(f.memories.map((m) => dayKey(m.sentAt)));
  let n = 0; const d = new Date();
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1); // streak survives until tonight
  while (days.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
  return { days: n, sharedToday: days.has(dayKey(new Date())) };
}
const online = {}; // code -> Set of parent socket ids
function view(f) {
  return { ...f, streak: streak(f), parentOnline: (online[f.code]?.size || 0) > 0 };
}
function push(f, event) {
  save();
  io.to(f.code).emit('family', view(f));
  if (event) io.to(f.code).emit('event', event);
}
function writeMedia(buf, mime) {
  const name = `${rid(14)}.${extOf(mime)}`;
  fs.writeFileSync(path.join(MEDIA, name), buf);
  return `/media/${name}`;
}
// Optional memory video (memory-video/). Off unless MEMORY_VIDEO=on; when off, nothing below changes.
const VIDEO = process.env.MEMORY_VIDEO === 'on' ? require('./memory-video')({ app, db, fam, push, writeMedia, mediaDir: MEDIA }) : null;

// --- families ---
app.post('/api/families', (req, res) => {
  const b = req.body || {};
  if (!b.consent) return res.status(400).json({ error: 'Consent is needed before Cognii can record reactions.' });
  const code = newCode();
  const me = { id: rid(), name: clean(b.memberName, 40) || 'Me', relation: clean(b.relation, 30) || 'Family', avatar: null, joinedAt: Date.now() };
  const f = {
    code, createdAt: Date.now(),
    parent: { name: clean(b.parentName, 40) || 'Dad', callName: clean(b.callName, 30) || 'Dad', memory: clean(b.memory, 40), loves: (b.loves || []).map((x) => clean(x, 30)).slice(0, 12), avatar: null },
    goal: clean(b.goal, 20) || 'daily',
    consent: { by: me.name, onBehalf: !!b.onBehalf, at: Date.now() },
    paused: false, members: [me], memories: [], reactions: [],
  };
  db.families[code] = f; save();
  res.json({ code, memberId: me.id, family: view(f) });
});
app.get('/api/families/:code', (req, res) => { const f = fam(req, res); if (f) res.json(view(f)); });
app.post('/api/families/:code/members', (req, res) => {
  const f = fam(req, res); if (!f) return;
  const me = { id: rid(), name: clean(req.body.name, 40) || 'Family', relation: clean(req.body.relation, 30) || 'Family', avatar: null, joinedAt: Date.now() };
  f.members.push(me); push(f, { type: 'member:new', name: me.name });
  res.json({ memberId: me.id, family: view(f) });
});
app.post('/api/families/:code/members/:mid/avatar', raw, (req, res) => {
  const f = fam(req, res); if (!f) return;
  const m = f.members.find((x) => x.id === req.params.mid); if (!m) return res.status(404).json({ error: 'Member not found' });
  m.avatar = writeMedia(req.body, req.get('content-type')); push(f);
  res.json({ avatar: m.avatar });
});
app.post('/api/families/:code/paused', (req, res) => {
  const f = fam(req, res); if (!f) return;
  f.paused = !!req.body.paused; push(f, { type: 'paused', paused: f.paused }); res.json(view(f));
});

// --- memories ---
app.post('/api/families/:code/memories', raw, (req, res) => {
  const f = fam(req, res); if (!f) return;
  const from = f.members.find((x) => x.id === req.query.memberId);
  if (!from) return res.status(403).json({ error: 'Join the family first.' });
  if (!req.body || !req.body.length) return res.status(400).json({ error: 'The photo or video did not arrive. Try sending again.' });
  const mime = req.get('content-type') || 'application/octet-stream';
  const m = { id: rid(), from: from.id, kind: mime.startsWith('video') ? 'video' : 'photo', url: writeMedia(req.body, mime), mime,
    caption: clean(req.query.caption, 120), sentAt: Date.now(), status: 'unseen', hidden: false };
  f.memories.push(m);
  if (VIDEO) VIDEO.enqueue(f, m);
  push(f, { type: 'memory:new', memoryId: m.id, from: from.name });
  res.json(m);
});
app.post('/api/families/:code/memories/:id/status', (req, res) => {
  const f = fam(req, res); if (!f) return;
  const m = f.memories.find((x) => x.id === req.params.id); if (!m) return res.status(404).json({ error: 'Memory not found' });
  const s = req.body.status;
  if (s === 'watching' && m.status !== 'reacted') m.status = 'watching';
  else if (s === 'seen' && m.status !== 'reacted') m.status = 'seen';
  else if (s === 'unseen' && m.status === 'watching') m.status = 'unseen';
  else if (s === 'hidden') m.hidden = !!req.body.hidden;
  m.lastWatched = Date.now();
  push(f, { type: 'memory:' + s, memoryId: m.id });
  res.json(m);
});
app.post('/api/families/:code/memories/:id/reactions', raw, (req, res) => {
  const f = fam(req, res); if (!f) return;
  const m = f.memories.find((x) => x.id === req.params.id); if (!m) return res.status(404).json({ error: 'Memory not found' });
  if (!req.body || !req.body.length) return res.status(400).json({ error: 'Empty clip' });
  const r = { id: rid(), memoryId: m.id, url: writeMedia(req.body, req.get('content-type')), mime: req.get('content-type'),
    len: Math.max(1, Math.round(+req.query.len || 0)), at: Date.now() };
  f.reactions.push(r); m.status = 'reacted';
  push(f, { type: 'reaction:new', reactionId: r.id, memoryId: m.id });
  res.json(r);
});
app.delete('/api/families/:code/reactions/:id', (req, res) => {
  const f = fam(req, res); if (!f) return;
  const r = f.reactions.find((x) => x.id === req.params.id); if (!r) return res.status(404).json({ error: 'Clip not found' });
  f.reactions = f.reactions.filter((x) => x.id !== r.id);
  try { fs.unlinkSync(path.join(MEDIA, path.basename(r.url))); } catch {}
  const m = f.memories.find((x) => x.id === r.memoryId);
  if (m && !f.reactions.some((x) => x.memoryId === m.id)) m.status = 'seen';
  push(f, { type: 'reaction:deleted' }); res.json({ ok: true });
});

// Hackathon only: wipe this family's memories and clips (files too) so the demo can start clean. Members and consent stay.
app.post('/api/families/:code/reset', (req, res) => {
  const f = fam(req, res); if (!f) return;
  for (const x of [...f.memories, ...f.reactions]) { try { fs.unlinkSync(path.join(MEDIA, path.basename(x.url))); } catch {}
    if (x.video && x.video.url) try { fs.unlinkSync(path.join(MEDIA, path.basename(x.video.url))); } catch {} }
  f.memories = []; f.reactions = []; f.paused = false;
  push(f, { type: 'reset' }); res.json({ ok: true });
});

app.get('/api/qr', async (req, res) => {
  const svg = await QR.toString(String(req.query.text || '').slice(0, 300), { type: 'svg', margin: 1, color: { dark: '#1C2024', light: '#FFFFFF' } });
  res.type('image/svg+xml').send(svg);
});

// --- realtime ---
io.on('connection', (socket) => {
  socket.on('join', ({ code, role } = {}) => {
    code = String(code || '').toUpperCase();
    const f = db.families[code]; if (!f) return socket.emit('gone');
    socket.join(code); socket.data = { code, role };
    if (role === 'parent') { (online[code] ||= new Set()).add(socket.id); push(f, { type: 'parent:online' }); }
    else socket.emit('family', view(f));
  });
  socket.on('disconnect', () => {
    const { code, role } = socket.data || {};
    if (role === 'parent' && online[code]) {
      online[code].delete(socket.id);
      const f = db.families[code]; if (!f) return;
      // Screen went away mid-watch with no reaction: put it back in the queue so it isn't stuck on "Watching now".
      if (!online[code].size) f.memories.forEach((m) => { if (m.status === 'watching') m.status = 'unseen'; });
      push(f, online[code].size ? null : { type: 'parent:offline' });
    }
  });
});

server.listen(PORT, () => console.log(`Cognii is running at http://localhost:${PORT}\nPhones need an https link: run "npm run share" in a second terminal.`));
