// Optional memory video: one family photo + caption → a short, gentle MP4 for the parent's screen.
// Off unless MEMORY_VIDEO=on. Generation runs in the background and never blocks upload or display:
// the still photo always shows, and the video plays only once it is ready AND a family member approved it.
// Any failure, timeout or missing key → the memory stays a photo; the error is logged.
//
// Env:
//   MEMORY_VIDEO=on                       turn the feature on (anything else = off, app unchanged)
//   MEMORY_VIDEO_PROVIDER=mock|fal|weave  which pipeline makes the video (default mock)
//   MEMORY_VIDEO_DAILY_CAP=10             most videos per family per day (cost guard)
//   MEMORY_VIDEO_TIMEOUT_MS=480000        give up after this long
const fs = require('fs');
const path = require('path');

const PHOTO_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']); // HEIC/GIF: providers can't take them
const sameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();

function loadProvider(name) {
  const file = path.join(__dirname, 'providers', `${name}.js`);
  if (!/^[a-z]+$/.test(name) || !fs.existsSync(file)) throw new Error(`No memory-video provider "${name}"`);
  return require(file);
}

module.exports = function memoryVideo({ app, db, fam, push, writeMedia, mediaDir, log = console }) {
  const providerName = (process.env.MEMORY_VIDEO_PROVIDER || 'mock').toLowerCase();
  const cap = Math.max(0, parseInt(process.env.MEMORY_VIDEO_DAILY_CAP || '10', 10) || 0);
  const timeoutMs = Math.max(1000, parseInt(process.env.MEMORY_VIDEO_TIMEOUT_MS || '480000', 10) || 480000);
  let provider = null;
  try { provider = loadProvider(providerName); } catch (e) { log.error('[memory-video]', e.message); }

  // Jobs live in memory: anything still "pending" from before a restart will never finish.
  for (const f of Object.values(db.families || {})) {
    let changed = false;
    for (const m of f.memories || []) if (m.video && m.video.status === 'pending') { Object.assign(m.video, { status: 'failed', error: 'Server restarted' }); changed = true; }
    if (changed) push(f); // saves db.json
  }

  const find = (f, id) => f.memories.find((x) => x.id === id);
  const removeFile = (url) => { if (url) try { fs.unlinkSync(path.join(mediaDir, path.basename(url))); } catch {} };

  async function run(f, m) {
    let timer;
    try {
      if (!provider) throw new Error(`Provider "${providerName}" is not available`);
      const job = provider.generate({ imagePath: path.join(mediaDir, path.basename(m.url)), mime: m.mime, caption: m.caption || '' });
      const out = await Promise.race([job, new Promise((_, no) => { timer = setTimeout(() => no(new Error(`Timed out after ${timeoutMs} ms`)), timeoutMs); })]);
      if (!out || !out.buffer || !out.buffer.length) throw new Error('Provider returned no video');
      if (!find(f, m.id) || !m.video || m.video.status !== 'pending') return; // memory was reset or discarded meanwhile
      Object.assign(m.video, { status: 'ready', url: writeMedia(out.buffer, out.mime || 'video/mp4'), approved: false, readyAt: Date.now() });
      push(f, { type: 'video:ready', memoryId: m.id });
    } catch (e) {
      log.error(`[memory-video] ${f.code}/${m.id} failed:`, e && e.message ? e.message : e);
      if (m.video && m.video.status === 'pending') { Object.assign(m.video, { status: 'failed', error: String((e && e.message) || e).slice(0, 200) }); push(f); }
    } finally { clearTimeout(timer); }
  }

  // Guarded hook, called right after a memory is saved. Sets the field synchronously, generates later.
  function enqueue(f, m) {
    try {
      if (m.kind !== 'photo' || !PHOTO_TYPES.has((m.mime || '').split(';')[0].trim())) return;
      const today = f.memories.filter((x) => x.video && sameDay(x.sentAt, m.sentAt)).length;
      if (today >= cap) { log.warn(`[memory-video] ${f.code}: daily cap of ${cap} reached, keeping the photo`); return; }
      m.video = { status: 'pending', approved: false, at: Date.now() };
      setImmediate(() => run(f, m));
    } catch (e) { log.error('[memory-video] enqueue failed:', e.message); }
  }

  // Family review: only an approved video ever reaches the parent's screen (faces can drift).
  app.post('/api/families/:code/memories/:id/video/approve', (req, res) => {
    const f = fam(req, res); if (!f) return;
    const m = find(f, req.params.id);
    if (!m || !m.video || m.video.status !== 'ready') return res.status(404).json({ error: 'That video isn’t ready.' });
    m.video.approved = true; m.video.approvedAt = Date.now();
    push(f, { type: 'video:approved', memoryId: m.id }); res.json(m);
  });
  app.post('/api/families/:code/memories/:id/video/discard', (req, res) => {
    const f = fam(req, res); if (!f) return;
    const m = find(f, req.params.id);
    if (!m || !m.video) return res.status(404).json({ error: 'That video isn’t there.' });
    removeFile(m.video.url);
    m.video = { status: 'discarded', approved: false, at: Date.now() };
    push(f, { type: 'video:discarded', memoryId: m.id }); res.json(m);
  });

  log.log(`[memory-video] on · provider ${providerName}${provider ? '' : ' (unavailable: photos stay photos)'} · cap ${cap}/day`);
  return { enqueue };
};
