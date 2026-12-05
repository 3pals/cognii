/* Cognii client: onboarding (Duolingo-style), family app (camera + storyline), parent screen (calm, one button). */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const app = $('#app'), live = $('#live');
const P = {
  play:'<polygon points="6 3 20 12 6 21 6 3"/>', camera:'<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
  check:'<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/>', clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>', eye:'<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  upload:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>', image:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/>',
  users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>', x:'<path d="M18 6 6 18M6 6l12 12"/>',
  left:'<path d="m15 18-6-6 6-6"/>', right:'<path d="m9 18 6-6-6-6"/>', flame:'<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  flip:'<path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M8 16H3v5"/>', heart:'<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  story:'<path d="M12 3v6"/><circle cx="12" cy="12" r="3"/><path d="M12 15v6"/>', camOff:'<path d="m2 2 20 20"/><path d="M7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16"/><path d="M9.5 4h5L17 7h3a2 2 0 0 1 2 2v7.5"/><path d="M14.12 15.12A3 3 0 1 1 9.88 10.88"/>', square:'<rect x="5" y="5" width="14" height="14" rx="2"/>', pause:'<circle cx="12" cy="12" r="10"/><path d="M10 15V9M14 15V9"/>',
  lock:'<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', share:'<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="m16 6-4-4-4 4"/><path d="M12 2v13"/>',
  tablet:'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M12 18h.01"/>', spark:'<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/>', send:'<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'
};
// Logo (identity v0.2): two i's, two people, two keys. SVG fills take hex, so brand colours are repeated here.
const BRAND = { ivory: '#FBF6EE', charcoal: '#2A2630', brick: '#9E3524' };
const mark = (ink = BRAND.charcoal, dot = BRAND.brick, label = '') => `<svg class="mark" viewBox="0 0 62 92" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><circle cx="12" cy="12" r="12" fill="${ink}"/><rect y="32" width="24" height="60" rx="12" fill="${ink}"/><circle cx="50" cy="12" r="12" fill="${dot}"/><rect x="38" y="32" width="24" height="60" rx="12" fill="${ink}"/></svg>`;
const wordmark = () => `<span class="wordmark" role="img" aria-label="Cognii"><span aria-hidden="true">cogn</span>${mark()}</span>`;
const ic = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n] || ''}</svg>`;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const store = { get() { try { return JSON.parse(localStorage.getItem('cognii') || '{}'); } catch { return {}; } }, set(o) { try { localStorage.setItem('cognii', JSON.stringify(o)); } catch {} } };
let ME = store.get();
let F = null, socket = null;
const haptic = (p = 10) => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };
const say = (m) => { live.textContent = ''; setTimeout(() => (live.textContent = m), 60); };
const api = async (url, opts = {}) => {
  const r = await fetch(url, opts); const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Something went wrong. Check the connection and try again.');
  if (opts.method && opts.method !== 'GET') kick();
  return j;
};
// Cloud (Vercel) has no sockets or disk: the Socket.IO script is an empty stub there, so `io` is missing.
// The app then polls once a second, and files go straight to storage (see mediaBody).
const CLOUDMODE = typeof io === 'undefined';
let kick = () => {};
// What to send as a request body for a photo, video or clip. Local: the file itself.
// Cloud: upload the file to storage with a one-time link, then send its name as JSON.
async function mediaBody(blob, type, onProgress) {
  type = type || blob.type || 'application/octet-stream';
  if (!CLOUDMODE) return { body: blob, type };
  const up = await api('/api/upload-url', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mime: type }) });
  await new Promise((res, rej) => {
    const x = new XMLHttpRequest(); x.open('PUT', up.url); x.setRequestHeader('Content-Type', type.split(';')[0]);
    if (onProgress) x.upload.onprogress = onProgress;
    x.onload = () => (x.status < 300 ? res() : rej(new Error('upload ' + x.status))); x.onerror = () => rej(new Error('network'));
    x.send(blob);
  });
  return { body: JSON.stringify({ file: up.file, mime: type }), type: 'application/json' };
}
const postJSON = (url, body) => api(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
const fmtT = (t) => new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const dayLabel = (t) => { const d = new Date(t), n = new Date(); const y = new Date(); y.setDate(n.getDate() - 1);
  if (d.toDateString() === n.toDateString()) return 'Today'; if (d.toDateString() === y.toDateString()) return 'Yesterday';
  return d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }); };
const len = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
const partOfDay = () => { const h = new Date().getHours(); return h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening'; };
const pickMime = (video = true) => { const c = video ? ['video/mp4;codecs=avc1,mp4a', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'] : [];
  return (window.MediaRecorder && c.find((m) => MediaRecorder.isTypeSupported(m))) || ''; };

/* ---------- Kin, the mascot (original character: a little orb with a face) ---------- */
let kinN = 0;
// Kin (team board "Avatar v3"): one figure from the ii logo in brick, ivory eyes, charcoal pupils. Flat, no gradient.
// It breathes slowly; tap it and it wriggles, laughs and buzzes once (see the .kin click handler below).
function kin(mood = 'happy', cls = '') {
  kinN++;
  const iv = '#FBF6EE', ink = '#2A2630', br = '#9E3524';
  const smileEyes = `<path d="M43 33 Q50 24 57 33M63 33 Q70 24 77 33" stroke="${iv}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  const openMouth = `<path d="M49 42h22c0 9-5 13-11 13s-11-4-11-13z" fill="${iv}"/>`;
  const eyes = `<g class="eye"><ellipse cx="50" cy="30" rx="6.5" ry="8.5" fill="${iv}"/><ellipse cx="51" cy="32" rx="3.2" ry="4.2" fill="${ink}"/></g><g class="eye"><ellipse cx="70" cy="30" rx="6.5" ry="8.5" fill="${iv}"/><ellipse cx="71" cy="32" rx="3.2" ry="4.2" fill="${ink}"/></g>`;
  const mouth = mood === 'wow' ? `<ellipse cx="60" cy="48" rx="5" ry="6" fill="${iv}"/>` : `<path d="M51 45 Q60 53 69 45" stroke="${iv}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  return `<svg class="kin ${cls}" viewBox="0 0 120 124" role="img" aria-label="Kin"><ellipse cx="60" cy="119" rx="26" ry="4" fill="rgba(42,38,48,.14)"/>
  <g class="kin-fig"><rect x="38" y="68" width="44" height="50" rx="22" fill="${br}"/><circle cx="60" cy="34" r="30" fill="${br}"/>
  <g class="f-rest">${mood === 'cheer' ? smileEyes + openMouth : eyes + mouth}</g><g class="f-laugh">${smileEyes}${openMouth}</g></g></svg>`;
}
function laughSound() { try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; actx = actx || new AC(); actx.resume(); const now = actx.currentTime;
  [620, 560, 520, 470].forEach((f, i) => { const o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; const t = now + i * .16;
    o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .82, t + .12);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.08, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .13);
    o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + .15); }); } catch {} }
document.addEventListener('click', (e) => { const k = e.target.closest && e.target.closest('.kin'); if (!k || k.classList.contains('tickle')) return;
  k.classList.add('tickle'); laughSound(); haptic([30, 50, 30]); setTimeout(() => k.classList.remove('tickle'), 1600); });
function confetti(n = 80) {
  const c = document.createElement('div'); c.className = 'confetti';
  const cols = [BRAND.brick, BRAND.charcoal, '#6B6258', '#D9CAB3', '#EADFCF'];
  c.innerHTML = Array.from({ length: n }, () => `<i style="left:${Math.random() * 100}%;background:${cols[Math.random() * cols.length | 0]};--dx:${(Math.random() - .5) * 200}px;--r:${Math.random() * 720}deg;animation-duration:${1.8 + Math.random() * 1.6}s;animation-delay:${Math.random() * .4}s"></i>`).join('');
  document.body.appendChild(c); setTimeout(() => c.remove(), 4200);
}
function toast(msg, icon = 'check', action) {
  document.querySelectorAll('.toast').forEach((t) => t.remove());
  const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status');
  t.innerHTML = `${ic(icon)}<span>${esc(msg)}</span>${action ? `<button class="btn btn-link" style="height:32px">${esc(action.label)}</button>` : ''}`;
  if (action) t.querySelector('button').onclick = () => { t.remove(); action.fn(); };
  document.body.appendChild(t); say(msg); setTimeout(() => t.remove(), 5000);
}

/* ---------- router ---------- */
// The parent's screen is always light (ICP study: no dark mode) and turns warmer in the evening.
function parentMode(on) {
  const r = document.documentElement;
  if (on) { r.dataset.mode = 'parent'; r.classList.toggle('eve', partOfDay() === 'evening'); }
  else { delete r.dataset.mode; r.classList.remove('eve'); }
  document.querySelectorAll('meta[name=theme-color]').forEach((m) => { if (on) { m.dataset.c = m.dataset.c || m.content; m.content = getComputedStyle(r).getPropertyValue('--sn-bg').trim() || '#FBF6EE'; } else if (m.dataset.c) m.content = m.dataset.c; });
}
function route() {
  const h = location.hash.replace(/^#\/?/, '');
  parentMode(h.startsWith('parent') && ME.role === 'parent');
  const [name, arg] = h.split('/');
  if (name === 'start') return startOnboarding('family');
  if (name === 'join') return startOnboarding('join', arg);
  if (name === 'setup') return startOnboarding('parent', arg);
  if (name === 'family' && ME.role === 'family') return familyApp();
  if (name === 'parent' && ME.role === 'parent') return parentApp();
  if (ME.role === 'family' && ME.code) { location.replace('#family'); return familyApp(); }
  if (ME.role === 'parent' && ME.code) { location.replace('#parent'); return parentApp(); }
  welcome();
}
// While a memory is playing the camera may be on: a back gesture must not swap the screen out from under the recording.
window.addEventListener('hashchange', () => { if (['starting', 'playing', 'ending'].includes(PS.state)) { history.replaceState(null, '', '#parent'); return; } route(); });

function welcome() {
  stopAll();
  app.innerHTML = `<div class="screen fade"><div class="welcome">${kin('happy', 'kin-lg')}
   <h1>${wordmark()}</h1><p>Share a moment with someone you love. See how it made them feel.</p></div>
   <div class="ob-foot">
    <a class="btn btn-primary chunky btn-block" href="#start">Get started</a>
    <a class="btn btn-secondary chunky btn-block" href="#join">I have a family code</a>
    <a class="btn btn-link" href="#setup">${ic('tablet')}Set up Mom or Dad’s screen</a>
   </div></div>`;
}

/* ---------- onboarding engine ---------- */
const OB = { flow: '', i: 0, d: {}, steps: [], dir: 1 };
const callName = () => (OB.d.callName === 'Someone else' ? OB.d.otherName : OB.d.callName) || 'them';
const FLOWS = {
  family: () => [
    { say: 'Hi, I’m Kin! Let’s get you sharing with someone you love. It takes a minute.', q: 'What’s your first name?', input: 'name', ph: 'e.g. Maya' },
    { say: () => `Nice to meet you, ${OB.d.name}!`, q: 'Who is this for?', tiles: 'callName', opts: [['Mom', 'heart'], ['Dad', 'heart'], ['Grandma', 'heart'], ['Grandpa', 'heart'], ['Someone else', 'users']], other: 'What do you call them?' },
    { say: () => `${callName()} is lucky to have you.`, q: () => `And you are ${callName()}’s…`, tiles: 'relation', opts: [['Daughter'], ['Son'], ['Grandchild'], ['Partner'], ['Other family']], two: true },
    { say: () => `Thanks! Now a little about ${callName()}.`, q: () => `What is ${callName()}’s first name?`, hint: () => `${callName()}’s name, not yours. Their screen greets them with it.`, input: 'parentName', ph: () => `${callName()}’s first name, e.g. Roberto`, greet: true },
    { say: () => `${callName()} will see your face whenever you send something. Faces are easier to recognise than names.`, q: 'Take a selfie', hint: 'Optional. You can add it later.', selfie: true },
    { q: () => `Before ${callName()}’s camera turns on`, consent: true, cta: 'I agree', submit: createFamily },
  ],
  join: (code) => [
    { say: 'Welcome! Let’s find your family.', q: 'Enter your family code', code: true, preset: code, submit: findFamily },
    { say: () => `Found it! This is the family for ${OB.d.family.parent.callName}.`, q: 'What’s your first name?', input: 'name', ph: 'e.g. Leo' },
    { q: () => `How are you related to ${OB.d.family.parent.callName}?`, tiles: 'relation', opts: [['Daughter'], ['Son'], ['Grandchild'], ['Partner'], ['Other family']], two: true },
    { say: () => `${OB.d.family.parent.callName} will see your face whenever you send something.`, q: 'Take a selfie', selfie: true, submit: joinFamily },
  ],
  parent: (code) => [
    { say: 'Let’s set up the screen your loved one will use. Do this on their phone or tablet, together.', q: 'Enter the family code', code: true, preset: code, submit: findFamily },
    { say: () => `Found ${OB.d.family.parent.name}’s family.`, q: () => `Is this ${OB.d.family.parent.name}’s phone or tablet?`, tiles: 'confirm', opts: [['Yes, this is their screen', 'tablet'], ['No, go back', 'left']] },
    { say: () => `Cognii records only while ${OB.d.family.parent.callName} watches something from family. You only need to allow this once.`, q: 'Allow the camera', allowCam: true },
    { say: 'Almost there! A few tips so it’s always ready.', q: 'Keep it ready', tips: true, cta: 'Done' , submit: finishParent },
  ],
};
function startOnboarding(flow, arg) {
  stopAll();
  if (OB.flow !== flow) { OB.flow = flow; OB.i = 0; OB.d = {}; OB.pct = null; OB.last = null; }
  OB.steps = FLOWS[flow](arg ? arg.toUpperCase() : '');
  renderStep();
}
const val = (x) => (typeof x === 'function' ? x() : x);
function stepValid(s) {
  const d = OB.d;
  if (s.input) return (d[s.input] || '').trim().length > 0;
  if (s.tiles) return !!d[s.tiles] && !(s.other && d[s.tiles] === 'Someone else' && !(d.otherName || '').trim());
  if (s.chips) return (d[s.chips] || []).length > 0;
  if (s.selfie) return !!d.selfie;
  if (s.consent) return !!d.consent;
  if (s.code) return (d.code || '').length === 6;
  if (s.allowCam) return !!d.camOK;
  return true;
}
function renderStep() {
  const s = OB.steps[OB.i], d = OB.d, total = OB.steps.length;
  if (!d.code && s.preset) d.code = s.preset;
  const pct = Math.round(((OB.i + (s.hero ? 0.3 : 1)) / (total + 1)) * 100);
  let body = '';
  if (s.hero) body = `<div class="celebrate" style="flex:0;padding:12px 0">${kin('happy', 'kin-lg')}</div>`;
  if (s.input) body = `<input class="field-big" id="obIn" autocomplete="given-name" autocapitalize="words" enterkeyhint="next" placeholder="${esc(val(s.ph) || '')}" value="${esc(d[s.input] || '')}" maxlength="40">${s.greet ? `<div class="greet-preview"><span>On ${esc(callName())}’s screen</span><b>Good ${partOfDay()}, <span id="obGreet">${esc((d[s.input] || '').trim() || '…')}</span></b></div>` : ''}`;
  if (s.tiles) body = `<div class="tiles ${s.two ? 'two' : ''}" role="radiogroup">${s.opts.map(([l, i, sub]) => `<button class="tile" role="radio" data-tile="${esc(l)}" aria-checked="${d[s.tiles] === l}">${i ? `<span class="em">${ic(i)}</span>` : ''}<span>${esc(l)}${sub ? `<small>${esc(sub)}</small>` : ''}</span></button>`).join('')}</div>
    ${s.other && d[s.tiles] === 'Someone else' ? `<input class="field-big" id="obOther" placeholder="${esc(s.other)}" value="${esc(d.otherName || '')}" maxlength="30">` : ''}`;
  if (s.chips) body = `<div class="chips">${s.opts.map((o) => `<button class="chip" data-chip="${esc(o)}" aria-pressed="${(d[s.chips] || []).includes(o)}">${esc(o)}</button>`).join('')}</div>`;
  if (s.selfie) body = `<div class="selfie" id="selfie">${d.selfieUrl ? `<img src="${d.selfieUrl}" alt="Your selfie">` : `<video id="sv" playsinline muted autoplay></video>`}</div>
    <div style="display:flex;justify-content:center">${d.selfieUrl ? `<button class="btn btn-link" data-act="retake">${ic('flip')}Retake</button>` : `<button class="btn btn-secondary chunky" data-act="snap" style="min-width:200px">${ic('camera')}Take photo</button>`}</div><p class="err" id="obErr" hidden></p>`;
  if (s.consent) body = `<ul class="consent-list">
    <li>${ic('camera')}<span>Records only while ${esc(callName())} watches something you sent</span></li>
    <li>${ic('eye')}<span>“Camera and sound on” shows on their screen the whole time</span></li>
    <li>${ic('lock')}<span>Clips go only to your family. Never public.</span></li>
    <li>${ic('pause')}<span>You can pause recording or delete any clip</span></li></ul>
    <label class="check-row"><input type="checkbox" id="obConsent" ${d.consent ? 'checked' : ''}><span>${esc(d.parentName || callName())} agreed, or I make decisions on their behalf</span></label>`;
  if (s.code) body = `<div class="code-boxes">${[0, 1, 2, 3, 4, 5].map((i) => `<input inputmode="text" autocapitalize="characters" maxlength="1" aria-label="Letter ${i + 1}" data-ci="${i}" value="${esc((d.code || s.preset || '')[i] || '')}">`).join('')}</div><p class="err" id="obErr" hidden></p>`;
  if (s.allowCam) body = `<div class="selfie" id="selfie">${d.camOK ? '<video id="sv" playsinline muted autoplay></video>' : `<div style="display:grid;place-items:center;height:100%;color:var(--text-2)">${ic('camera')}</div>`}</div>
    <div style="display:flex;justify-content:center">${d.camOK ? `<span class="pill p-success">${ic('check')}Camera ready</span>` : `<button class="btn btn-primary chunky" data-act="allow" style="min-width:220px">${ic('camera')}Allow camera</button>`}</div><p class="err" id="obErr" hidden></p>`;
  if (s.tips) body = `<ul class="consent-list">
    <li>${ic('home')}<span><b>Add to Home Screen.</b> iPhone: Share, then Add to Home Screen. Android: menu, then Install app.</span></li>
    <li>${ic('tablet')}<span><b>Plug it in</b> and stand it where they sit most.</span></li>
    <li>${ic('heart')}<span><b>Turn the volume up</b> so videos from family can be heard.</span></li></ul>`;
  const sayText = s.replyText || val(s.say);
  // Same step redrawn (selfie taken, retake): no slide-in. New step: slide, and the bar springs from where it was.
  const same = OB.last === OB.flow + OB.i; OB.last = OB.flow + OB.i;
  const from = OB.pct == null ? pct : OB.pct; OB.pct = pct;
  app.innerHTML = `<div class="screen ${same ? 'still' : OB.dir < 0 ? 'back' : ''} ${OB.flow === 'parent' ? 'senior' : ''}">
   <div class="ob-top"><button class="btn-icon btn" data-act="back" aria-label="${OB.i ? 'Back' : 'Close'}">${ic(OB.i ? 'left' : 'x')}</button><div class="prog" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Setup progress"><i style="width:${from}%"></i></div></div>
   <div class="ob-body">
    ${sayText && !s.hero ? `<div class="kin-row">${kin(s.replyText ? 'wow' : 'happy', s.replyText ? 'hop' : '')}<div class="bubble">${esc(sayText)}</div></div>` : ''}
    ${s.hero ? `<div class="bubble" style="align-self:stretch">${esc(sayText)}</div>` : ''}
    ${val(s.q) ? `<h1 class="q">${esc(val(s.q))}</h1>` : ''}${s.hint ? `<p class="hint">${esc(val(s.hint))}</p>` : ''}
    ${body}
   </div>
   <div class="ob-foot"><button class="btn btn-primary chunky btn-block" data-act="next" ${stepValid(s) ? '' : 'disabled'}>${esc(s.cta || 'Continue')}</button>
   ${s.selfie && !d.selfieUrl ? '<button class="btn btn-link" data-act="skip">Skip for now</button>' : ''}</div></div>`;
  OB.dir = 1;
  if (from !== pct) { const bar = app.querySelector('.prog i'); void bar.offsetWidth; bar.style.width = pct + '%'; }
  const inp = $('#obIn') || $('#obOther'); if (inp) setTimeout(() => inp.focus(), 350);
  if (s.code) { const first = [...app.querySelectorAll('[data-ci]')].find((x) => !x.value); setTimeout(() => (first || app.querySelector('[data-ci="5"]')).focus(), 350); }
  if ((s.selfie && !d.selfieUrl) || (s.allowCam && d.camOK)) startPreview();
}
// Kin hops when you answer; with a reply, it says it in the bubble with a "wow" face.
function kinReact(text) {
  let row = app.querySelector('.kin-row');
  if (text) {
    const html = `${kin('wow', 'hop')}<div class="bubble">${esc(text)}</div>`;
    if (row) row.innerHTML = html;
    else { app.querySelector('.ob-body').insertAdjacentHTML('afterbegin', `<div class="kin-row">${html}</div>`); }
    say(text); return;
  }
  const k = row && row.querySelector('.kin'); if (!k) return;
  k.classList.remove('hop'); void k.getBoundingClientRect(); k.classList.add('hop');
}
function refreshNext() { const b = app.querySelector('[data-act=next]'); if (b) b.disabled = !stepValid(OB.steps[OB.i]); }
let preview = null;
async function startPreview() {
  stopPreview();
  try { preview = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 720 } }, audio: false });
    const v = $('#sv'); if (v) { v.srcObject = preview; v.play().catch(() => {}); } }
  catch (e) { const er = $('#obErr'); if (er) { er.hidden = false; er.textContent = camHelp(e); } }
}
function stopPreview() { if (preview) { preview.getTracks().forEach((t) => t.stop()); preview = null; } }
function camHelp(e) {
  if (!window.isSecureContext) return 'The camera needs a secure (https) link. Open Cognii from the https link.';
  if (e && e.name === 'NotAllowedError') return 'Camera is blocked. iPhone: Settings, Safari, Camera, Allow. Android: tap the lock by the address, then Camera, Allow.';
  return 'Couldn’t open the camera. Close other apps using it and try again.';
}
app.addEventListener('click', async (e) => {
  if (!app.querySelector('.ob-top') && !app.querySelector('.welcome')) return;
  const t = e.target.closest('[data-act],[data-tile],[data-chip]'); if (!t) return;
  const s = OB.steps[OB.i], d = OB.d;
  if (t.dataset.tile) {
    haptic(8); d[s.tiles] = t.dataset.tile;
    if (s.tiles === 'callName' && t.dataset.tile !== 'Someone else') d.otherName = '';
    if (s.tiles === 'confirm' && t.dataset.tile.startsWith('No')) { OB.flow = ''; location.hash = ''; return; }
    if (s.reply) { s.replyText = s.reply(t.dataset.tile); }
    // "Someone else" needs the extra name field, so redraw; otherwise update in place so the screen doesn't slide again.
    if (s.other) { renderStep(); return; }
    app.querySelectorAll('[data-tile]').forEach((x) => x.setAttribute('aria-checked', x === t));
    kinReact(s.replyText); refreshNext(); return;
  }
  if (t.dataset.chip) { haptic(8); const a = new Set(d[s.chips] || []); a.has(t.dataset.chip) ? a.delete(t.dataset.chip) : a.add(t.dataset.chip); d[s.chips] = [...a];
    t.setAttribute('aria-pressed', a.has(t.dataset.chip)); if (a.has(t.dataset.chip)) kinReact(); refreshNext(); return; }
  const act = t.dataset.act;
  if (act === 'back') { stopPreview(); if (OB.i === 0) { OB.flow = ''; location.hash = ''; welcome(); return; } OB.i--; OB.dir = -1; renderStep(); return; }
  if (act === 'snap') { const v = $('#sv'); if (!v || !v.videoWidth) return; const c = document.createElement('canvas'); const sz = Math.min(v.videoWidth, v.videoHeight);
    c.width = c.height = 480; const x = c.getContext('2d'); x.translate(480, 0); x.scale(-1, 1); x.drawImage(v, (v.videoWidth - sz) / 2, (v.videoHeight - sz) / 2, sz, sz, 0, 0, 480, 480);
    c.toBlob((b) => { d.selfie = b; d.selfieUrl = URL.createObjectURL(b); stopPreview(); haptic([10, 40, 10]); s.replyText = 'Looking great!'; renderStep(); }, 'image/jpeg', .88); return; }
  if (act === 'retake') { d.selfie = null; d.selfieUrl = null; s.replyText = ''; renderStep(); return; }
  if (act === 'skip') { stopPreview(); try { return s.submit ? await s.submit() : advance(); } catch (err) { toast(err.message, 'eye'); return; } }
  if (act === 'allow') { try { const st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: true }); st.getTracks().forEach((x) => x.stop()); d.camOK = true; haptic([10, 40, 10]); s.replyText = 'Looking good! The camera is ready.'; renderStep(); setTimeout(stopPreview, 4000); }
    catch (err) { const er = $('#obErr'); er.hidden = false; er.textContent = camHelp(err); } return; }
  if (act === 'next') {
    t.disabled = true;
    try { if (s.submit) await s.submit(); else advance(); }
    catch (err) { t.disabled = false; const er = $('#obErr'); if (er) { er.hidden = false; er.textContent = err.message; } else toast(err.message, 'eye'); haptic([30, 30, 30]); }
  }
});
app.addEventListener('input', (e) => {
  if (!app.querySelector('.ob-top')) return;
  const s = OB.steps[OB.i], d = OB.d, t = e.target;
  if (t.id === 'obIn') { d[s.input] = t.value; const g = $('#obGreet'); if (g) g.textContent = t.value.trim() || '…'; }
  if (t.id === 'obOther') d.otherName = t.value;
  if (t.id === 'obConsent') d.consent = t.checked;
  if (t.dataset.ci != null) {
    const v = t.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); t.value = v.slice(-1);
    const boxes = [...app.querySelectorAll('[data-ci]')];
    if (v.length > 1) { const all = v.slice(0, 6).split(''); boxes.forEach((b, i) => (b.value = all[i] || b.value)); }
    else if (v && +t.dataset.ci < 5) boxes[+t.dataset.ci + 1].focus();
    d.code = boxes.map((b) => b.value).join('');
  }
  refreshNext();
});
app.addEventListener('change', (e) => { if (e.target.id === 'obConsent') { OB.d.consent = e.target.checked; refreshNext(); } });
app.addEventListener('keydown', (e) => {
  if (e.target.dataset && e.target.dataset.ci != null && e.key === 'Backspace' && !e.target.value && +e.target.dataset.ci > 0) app.querySelector(`[data-ci="${+e.target.dataset.ci - 1}"]`).focus();
  if (e.key === 'Enter' && app.querySelector('.ob-top')) { const b = app.querySelector('[data-act=next]'); if (b && !b.disabled) b.click(); }
});
function advance() { haptic(10); stopPreview(); OB.i++; renderStep(); }
async function findFamily() {
  try { OB.d.family = await api(`/api/families/${OB.d.code}`); advance(); }
  catch (err) { const er = $('#obErr'); er.hidden = false; er.textContent = err.message; er.style.animation = 'none'; void er.offsetWidth; er.style.animation = ''; haptic([30, 30, 30]); app.querySelector('[data-act=next]').disabled = false; }
}
async function uploadAvatar(code, memberId) {
  if (!OB.d.selfie) return;
  try { const p = await mediaBody(OB.d.selfie, 'image/jpeg'); await fetch(`/api/families/${code}/members/${memberId}/avatar`, { method: 'POST', headers: { 'Content-Type': p.type }, body: p.body }); } catch {}
}
async function createFamily() {
  const d = OB.d; const cn = d.callName === 'Someone else' ? (d.otherName || 'them') : d.callName;
  const r = await postJSON('/api/families', { memberName: d.name, relation: d.relation, parentName: d.parentName, callName: cn, memory: d.memory, loves: d.loves, goal: d.goal, consent: d.consent, onBehalf: true });
  await uploadAvatar(r.code, r.memberId);
  ME = { code: r.code, memberId: r.memberId, role: 'family' }; store.set(ME);
  celebrate({ code: r.code, setup: true, cn });
}
async function joinFamily() {
  const r = await postJSON(`/api/families/${OB.d.code}/members`, { name: OB.d.name, relation: OB.d.relation });
  await uploadAvatar(OB.d.code, r.memberId);
  ME = { code: OB.d.code, memberId: r.memberId, role: 'family' }; store.set(ME);
  celebrate({ title: 'You’re in!', sub: `Send ${r.family.parent.callName} something small today. They’ll love it.` });
}
async function finishParent() {
  ME = { code: OB.d.code, role: 'parent' }; store.set(ME);
  stopPreview(); OB.flow = '';
  app.innerHTML = `<div class="screen fade senior"><div class="celebrate">${kin('cheer', 'kin-lg')}<h1>${esc(OB.d.family.parent.callName)}’s screen is ready</h1>
   <p class="hint" style="margin:0">When family sends something, it lights up here.</p></div>
   <div class="ob-foot"><button class="btn btn-primary chunky btn-block" id="go">Start</button></div></div>`;
  haptic([10, 60, 10, 60, 20]);
  // This one tap unlocks sound and the wake lock, then goes straight to the parent's home.
  $('#go').addEventListener('click', () => { startParent(); location.hash = '#parent'; }, { once: true });
}
function celebrate({ title, sub, code, setup, cn }) {
  stopPreview(); OB.flow = '';
  const link = `${location.origin}/#setup/${code}`;
  // A new family's parent screen is never set up yet, so that step leads and sending a memory waits as a quiet link.
  app.innerHTML = setup ? `<div class="screen fade"><div class="celebrate">${kin('happy')}<h1>Almost there!</h1>
   <div class="setup-card"><span class="pill p-warning">${ic('clock')}${esc(cn)}’s screen is not set up yet</span>
    <h2>One more step: set up ${esc(cn)}’s screen</h2>
    <ol><li>Open Cognii on ${esc(cn)}’s phone or tablet</li><li>Tap “Set up Mom or Dad’s screen”, then scan this or type the code</li></ol>
    <div class="qr"><img alt="QR code to set up their screen" src="/api/qr?text=${encodeURIComponent(link)}"></div>
    <div class="big-code" aria-label="Family code ${code.split('').join(' ')}">${code}</div></div>
   </div><div class="ob-foot"><button class="btn btn-primary chunky btn-block" data-setup-link>${ic('share')}Send the setup link</button>
   <a class="btn btn-link" href="#family">I’ll do this later</a></div></div>`
  : `<div class="screen fade"><div class="celebrate">${kin('cheer', 'kin-lg')}<h1>${esc(title)}</h1><p class="hint" style="margin:0">${esc(sub)}</p>
   </div><div class="ob-foot"><a class="btn btn-primary chunky btn-block" href="#family" data-open-cam="1">${ic('camera')}Send your first memory</a></div></div>`;
  if (!setup) confetti();
  haptic([10, 60, 10, 60, 20]);
  const c = app.querySelector('[data-open-cam]'); if (c) c.addEventListener('click', () => { pendingCam = true; });
  const sl = app.querySelector('[data-setup-link]');
  if (sl) sl.addEventListener('click', async () => {
    try {
      if (navigator.share) await navigator.share({ title: 'Set up Cognii', text: `Open this on ${cn}’s phone or tablet to set up their Cognii screen.`, url: link });
      else { await navigator.clipboard.writeText(link); toast('Setup link copied'); }
    } catch {}
  });
}
let pendingCam = false;

/* ---------- realtime ---------- */
function connect(role) {
  if (socket) return;
  if (CLOUDMODE) return pollFamily(role);
  socket = io({ transports: ['websocket', 'polling'] });
  socket.on('connect', () => { socket.emit('join', { code: ME.code, role }); offline(false); });
  // Family phones get a quiet banner; the parent's screen never shows connection problems, it just reconnects.
  socket.on('disconnect', () => { if (role === 'family') offline(true); });
  socket.on('family', (f) => { F = f; onFamily(); });
  socket.on('event', (e) => onEvent(e));
  socket.on('gone', () => { toast('This family no longer exists on this server.', 'eye'); });
}
// Cloud live updates: ask the server once a second, and at once after every change. After 10 quiet minutes it
// slows to every 5 s, and a hidden tab does not ask at all, so an idle screen stays inside the free hosting limits.
function pollFamily(role) {
  socket = { connected: false }; let seq = -1, rev = -1, on = null, fails = 0, busy = false, again = false, dead = false, t = 0, hot = Date.now();
  const tick = async () => {
    clearTimeout(t); if (dead) return; if (busy) { again = true; return; } busy = true;
    try {
      const ac = new AbortController(); const stop = setTimeout(() => ac.abort(), 8000); // a request that hangs must not freeze live updates
      const r = await fetch(`/api/families/${ME.code}/poll?role=${role}&seq=${seq}`, { cache: 'no-store', signal: ac.signal }).finally(() => clearTimeout(stop));
      if (r.status === 404) { dead = true; toast('This family no longer exists on this server.', 'eye'); return; }
      if (!r.ok) throw new Error('poll');
      const j = await r.json(); fails = 0; socket.connected = true; offline(false);
      const first = seq < 0; seq = j.seq;
      if (j.rev !== rev || j.family.parentOnline !== on) { rev = j.rev; on = j.family.parentOnline; F = j.family; onFamily(); hot = Date.now(); }
      if (!first) j.events.forEach((e) => onEvent(e));
    } catch { if (++fails > 2) { socket.connected = false; if (role === 'family') offline(true); } }
    finally { busy = false; if (!dead && (again || !document.hidden)) t = setTimeout(tick, again ? 0 : Date.now() - hot < 600000 ? 1000 : 5000); again = false; }
  };
  kick = () => { hot = Date.now(); if (busy) again = true; else { clearTimeout(t); t = setTimeout(tick, 0); } };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
  tick();
}
let offT = 0;
function offline(on) {
  clearTimeout(offT); const cur = $('.offline');
  if (!on) { if (cur) cur.remove(); return; }
  // Wait 1.5 s so a quick reconnect doesn't flash a banner.
  offT = setTimeout(() => { if ($('.offline') || ME.role !== 'family') return;
    const b = document.createElement('div'); b.className = 'offline'; b.setAttribute('role', 'status');
    b.innerHTML = `${ic('clock')}<span>Offline. Reconnecting…</span>`; document.body.appendChild(b); }, 1500);
}
window.addEventListener('offline', () => offline(true));
window.addEventListener('online', () => { if (socket && socket.connected) offline(false); });
function stopAll() { stopPreview(); closeCamera(); }
let onFamily = () => {}, onEvent = () => {};
const memberById = (id) => (F && F.members.find((m) => m.id === id)) || { name: 'Family', relation: '' };
const reactionsFor = (mid) => F.reactions.filter((r) => r.memoryId === mid).sort((a, b) => b.at - a.at);

/* ---------- family app ---------- */
const PROMPTS = { Music: 'Play a song you both love', Grandkids: 'A quick hello from the kids', 'Old photos': 'Snap an old photo from the album', Cooking: 'Show what’s cooking tonight', Faith: 'A photo from church or a prayer',
  Garden: 'What’s blooming outside', Sports: 'The game you’re watching', Pets: 'Say hi from the pet', Travel: 'Where you are right now', Dancing: 'A little dance for them' };
const STAT = { sending: ['neutral', 'upload', 'Sending'], unseen: ['warning', 'clock', 'Not seen yet'], watching: ['info', 'play', 'Watching now'], reacted: ['success', 'check', 'Reacted'], seen: ['info', 'eye', 'Seen · camera off'] };
const pill = (k) => { const [c, i, w] = STAT[k] || STAT.unseen; return `<span class="pill p-${c} ${k === 'watching' ? 'p-live' : ''}">${ic(i)}${w}</span>`; };
const mediaTag = (m, cls = '') => m.kind === 'video' ? `<video class="${cls}" src="${m.url}#t=0.1" muted playsinline preload="metadata"></video>` : `<img class="${cls}" src="${m.url}" alt="" loading="lazy">`;
const av = (m) => m.avatar ? `<span class="avatar"><img src="${m.avatar}" alt=""></span>` : `<span class="avatar" aria-hidden="true">${esc((m.name || '?')[0])}</span>`;
let famTab = 'story', seenRows = new Set();
async function familyApp() {
  stopPreview(); connect('family');
  if (!F) { try { F = await api(`/api/families/${ME.code}`); } catch (e) { app.innerHTML = `<div class="screen"><div class="welcome">${kin('wow', 'kin-lg')}<h1>Can’t reach your family</h1><p>${esc(e.message)}</p></div><div class="ob-foot"><button class="btn btn-primary chunky" onclick="location.reload()">Try again</button></div></div>`; return; } }
  onFamily = () => { if (location.hash.startsWith('#family')) renderFamily(); };
  onEvent = (e) => {
    const cn = F.parent.callName;
    if (e.type === 'memory:watching') { toast(`${cn} is watching now`, 'play'); haptic(20); }
    if (e.type === 'reaction:new') { haptic([20, 60, 20]); confetti(40); toast(`${cn} reacted to your memory`, 'heart', { label: 'Watch', fn: () => openReaction(e.reactionId) }); }
    if (e.type === 'parent:online') toast(`${cn}’s screen is on`, 'tablet');
    if (e.type === 'member:new') toast(`${e.name} joined the family`, 'users');
  };
  renderFamily();
  if (pendingCam) { pendingCam = false; openCamera(); }
}
function renderFamily() {
  const f = F, cn = f.parent.callName;
  const nav = `<nav class="tabs" aria-label="Cognii"><div>
    <button data-tab="story" ${famTab === 'story' ? 'aria-current="page"' : ''}>${ic('story')}Storyline</button>
    <button class="cam-tab" data-cam aria-label="Send ${esc(cn)} a photo or video">${ic('camera')}</button>
    <button data-tab="people" ${famTab === 'people' ? 'aria-current="page"' : ''}>${ic('users')}Family</button></div></nav>`;
  app.innerHTML = `<div class="fam">${famTab === 'story' ? storyline(f) : people(f)}</div>${nav}`;
  app.querySelectorAll('.tl-item[data-id]').forEach((el) => seenRows.add(el.dataset.id));
}
const ALBUM = 10;   // moments per album
const shortDate = (t) => new Date(t).toLocaleDateString([], { month: 'short', day: 'numeric' });
const albumSet = (f, k) => f.memories.slice().sort((a, b) => a.sentAt - b.sentAt).slice((k - 1) * ALBUM, k * ALBUM);
function storyline(f) {
  const cn = f.parent.callName; const st = f.streak;
  const last = f.reactions.slice().sort((a, b) => b.at - a.at)[0]; const lm = last && f.memories.find((m) => m.id === last.memoryId);
  const mine = (f.members.find((m) => m.id === ME.memberId) || {});
  const loves = f.parent.loves || []; const idea = PROMPTS[loves[(new Date().getDate()) % (loves.length || 1)]] || 'Your view right now';
  const mems = f.memories.slice().sort((a, b) => b.sentAt - a.sentAt);
  // The storyline is a winding path, newest at the top. Every ${ALBUM} moments close an album; the next one waits, locked, above.
  const total = mems.length; const zig = [0, 26, 44, 26]; let rows = '', lastLbl = '';
  if (total) { const have = total % ALBUM, k = Math.floor(total / ALBUM) + 1;
    rows += `<div class="alb-row locked" style="--o:${zig[3]}px"><span class="alb-node">${ic('lock')}</span><div class="tl-body"><div class="tl-t">Album ${k}</div>
      <div class="tl-m">${have} of ${ALBUM} moments · ${ALBUM - have} more to open it</div><div class="prog alb-prog" role="progressbar" aria-valuemin="0" aria-valuemax="${ALBUM}" aria-valuenow="${have}" aria-label="Album ${k} progress"><i style="width:${have / ALBUM * 100}%"></i></div></div></div>`; }
  mems.forEach((m, i) => {
    const ci = total - 1 - i;
    if ((ci + 1) % ALBUM === 0) { const k = (ci + 1) / ALBUM, set = albumSet(f, k);
      rows += `<button class="alb-row" data-album="${k}" style="--o:${zig[(i + 3) % 4]}px"><span class="alb-node">${mediaTag(set[0])}<span class="alb-ico">${ic('image')}</span></span><span class="tl-body"><span class="tl-t">Album ${k}</span>
        <span class="tl-m">${ALBUM} moments · ${shortDate(set[0].sentAt)} – ${shortDate(set[ALBUM - 1].sentAt)}</span><span class="alb-open">Open album</span></span></button>`; }
    const l = dayLabel(m.sentAt); if (l !== lastLbl) { rows += `<div class="tl-day">${l}</div>`; lastLbl = l; }
    const r = reactionsFor(m.id)[0]; const by = memberById(m.from); const title = m.caption || (m.kind === 'video' ? 'A video' : 'A photo');
    rows += `<div class="tl-item" data-id="${m.id}" style="--o:${zig[i % 4]}px;${seenRows.has(m.id) ? 'animation:none' : ''}"><div class="tl-mem"><button class="node st-${m.status}" data-mem="${m.id}" aria-label="Open ${esc(title)}">${mediaTag(m)}${m.kind === 'video' ? `<span class="node-pl">${ic('play')}</span>` : ''}</button><div class="tl-body">
      <div class="tl-t">${esc(title)}</div><div class="tl-m">From ${by.id === ME.memberId ? 'you' : esc(by.name)} · ${fmtT(m.sentAt)}${m.hidden ? ' · hidden' : ''}</div>${pill(m.status)}
      ${r ? `<div class="tl-react"><button class="react-row" data-react="${r.id}"><span class="face"><video src="${r.url}#t=0.1" muted playsinline preload="metadata"></video><span class="pl">${ic('play')}</span></span><span><b>${esc(cn)}’s reaction · ${len(r.len)}</b><span class="s">${dayLabel(r.at)}, ${fmtT(r.at)}</span></span></button></div>` : ''}</div></div></div>`;
  });
  return `<div class="fam-head"><div><h1 class="title">${mark()}Storyline</h1></div>${st.days ? `<span class="streak" aria-label="${st.days}-day family streak">${ic('flame')}${st.days}</span>` : ''}</div>
   <div class="ctx"><span class="dot ${f.parentOnline ? 'on' : ''}"></span>${esc(cn)}’s screen is ${f.parentOnline ? 'on' : 'off'}${f.paused ? ' · recording paused' : ''}</div>
   ${last ? `<div class="card hero"><div class="lbl">${esc(cn)}’s latest reaction</div><button class="react-row" data-react="${last.id}"><span class="face"><video src="${last.url}#t=0.1" muted playsinline preload="metadata"></video><span class="pl">${ic('play')}</span></span><span><b>${esc((lm && lm.caption) || 'Your memory')}</b><span class="s">${dayLabel(last.at)}, ${fmtT(last.at)} · ${len(last.len)}</span></span></button></div>` : ''}
   ${!loves.length && !ME.lovesSkip ? `<div class="card hero" style="display:flex;gap:14px;align-items:center">${kin('happy')}<div style="flex:1"><div class="lbl" style="margin:0 0 2px">Ideas for what to send</div><b>What does ${esc(cn)} love?</b></div><button class="btn btn-secondary" data-loves>Pick</button></div>` : ''}
   ${!st.sharedToday && (loves.length || ME.lovesSkip) ? `<div class="card hero" style="display:flex;gap:14px;align-items:center">${kin('happy')}<div style="flex:1"><div class="lbl" style="margin:0 0 2px">${st.days ? `Share today to keep your ${st.days}-day streak` : 'Today’s idea'}</div><b>${esc(idea)}</b></div><button class="btn btn-primary" data-cam aria-label="Open camera">${ic('camera')}</button></div>` : ''}
   ${mems.length ? `<div class="sec-h"><h2>Memories</h2><span class="tl-m" style="margin:0">${total} ${total === 1 ? 'moment' : 'moments'}</span></div><div class="path">${rows}</div>`
     : `<div class="card empty">${kin('happy')}<p>Send ${esc(cn)} your first photo or video. Their reaction will appear here.</p><button class="btn btn-primary chunky" data-cam>${ic('camera')}Open camera</button></div>`}`;
}
function people(f) {
  const cn = f.parent.callName; const link = `${location.origin}/#join/${f.code}`; const setup = `${location.origin}/#setup/${f.code}`;
  return `<div class="fam-head"><h1 class="title">${mark()}Family</h1></div><div class="ctx">${esc(f.parent.name)}’s family · code <b style="color:var(--text);letter-spacing:.08em">${f.code}</b></div>
   <div class="card list">
    <div class="li"><span class="avatar">${ic('tablet')}</span><span class="grow"><b>${esc(cn)} · ${esc(f.parent.name)}</b><span class="s">${f.parentOnline ? 'Screen is on now' : 'Screen is off'}</span></span>${f.paused ? `<span class="pill p-info">${ic('pause')}Paused</span>` : f.parentOnline ? `<span class="pill p-success">${ic('check')}Ready</span>` : `<span class="pill p-warning">${ic('clock')}Offline</span>`}</div>
    ${f.members.map((m) => `<div class="li">${av(m)}<span class="grow"><b>${esc(m.name)}${m.id === ME.memberId ? ' (you)' : ''}</b><span class="s">${esc(m.relation)}</span></span></div>`).join('')}
   </div>
   <div class="sec-h"><h2>Invite family</h2></div>
   <div class="card" style="padding:16px;display:flex;gap:16px;align-items:center"><div class="qr" style="width:120px;height:120px"><img alt="QR code to join" src="/api/qr?text=${encodeURIComponent(link)}"></div><div style="flex:1"><p style="margin:0 0 10px">Brothers, sisters, grandkids: everyone can send ${esc(cn)} moments.</p><button class="btn btn-secondary" data-share="${esc(link)}">${ic('share')}Share invite</button></div></div>
   <div class="sec-h"><h2>${esc(cn)}’s screen</h2></div>
   <div class="card" style="padding:16px;display:flex;gap:16px;align-items:center"><div class="qr" style="width:120px;height:120px"><img alt="QR code to set up their screen" src="/api/qr?text=${encodeURIComponent(setup)}"></div><div style="flex:1"><p style="margin:0 0 4px">Scan this on ${esc(cn)}’s phone or tablet to set it up.</p><p class="tl-m" style="margin:0">Code ${f.code}</p></div></div>
   <div class="sec-h"><h2>Consent and privacy</h2></div>
   <div class="card" style="padding:16px"><p style="margin:0 0 6px">Agreed by ${esc(f.consent.by)} on behalf of ${esc(f.parent.name)} · ${new Date(f.consent.at).toLocaleDateString([], { month: 'short', day: 'numeric' })}</p>
    <p class="tl-m" style="margin:0 0 8px">The camera records only while ${esc(cn)} watches something you sent, and their screen shows “Camera and sound on” the whole time. Clips go to this family only.</p>
    <button class="btn btn-secondary" data-pause>${ic('pause')}${f.paused ? 'Resume recording' : 'Pause recording'}</button></div>
   <div class="sec-h"><h2>Demo</h2></div>
   <div class="card" style="padding:16px"><p class="tl-m" style="margin:0 0 8px">Hackathon only. Deletes every memory and clip for this family so the demo starts clean. Members stay.</p>
    <div id="resetBox"><button class="btn btn-secondary" data-reset>Reset demo</button></div></div>
   <p style="text-align:center;margin-top:20px"><button class="btn btn-link" data-leave>Sign out on this phone</button></p>`;
}
app.addEventListener('click', async (e) => {
  if (!app.querySelector('.fam')) return;
  const t = e.target.closest('[data-tab],[data-cam],[data-react],[data-share],[data-pause],[data-leave],[data-reset],[data-reset-keep],[data-reset-yes],[data-loves],[data-mem],[data-album]'); if (!t) return;
  haptic(8);
  const box = $('#resetBox');
  if (t.hasAttribute('data-reset')) { box.innerHTML = `<div class="confirm" role="alert"><span>Delete every memory and clip? It can’t be undone.</span><div><button class="btn btn-secondary" data-reset-keep>Keep them</button><button class="btn btn-danger" data-reset-yes>Reset demo</button></div></div>`; box.querySelector('[data-reset-keep]').focus(); return; }
  if (t.hasAttribute('data-reset-keep')) { box.innerHTML = '<button class="btn btn-secondary" data-reset>Reset demo</button>'; box.firstChild.focus(); return; }
  if (t.hasAttribute('data-reset-yes')) { t.disabled = true; try { await postJSON(`/api/families/${ME.code}/reset`, {}); seenRows.clear(); toast('Demo reset. Ready for a fresh start.'); } catch (err) { t.disabled = false; toast(err.message, 'eye'); } return; }
  if (t.dataset.tab) { famTab = t.dataset.tab; renderFamily(); window.scrollTo({ top: 0 }); }
  else if (t.hasAttribute('data-cam')) openCamera();
  else if (t.hasAttribute('data-loves')) openLoves();
  else if (t.dataset.mem) openMemory(t.dataset.mem);
  else if (t.dataset.album) openAlbum(+t.dataset.album);
  else if (t.dataset.react) openReaction(t.dataset.react);
  else if (t.dataset.share) { const url = t.dataset.share; try { if (navigator.share) await navigator.share({ title: 'Join our family on Cognii', text: `Join us on Cognii to share moments with ${F.parent.callName}.`, url }); else { await navigator.clipboard.writeText(url); toast('Invite link copied'); } } catch {} }
  else if (t.hasAttribute('data-pause')) { await postJSON(`/api/families/${ME.code}/paused`, { paused: !F.paused }); toast(!F.paused ? 'Recording paused. They still see what you send.' : 'Recording resumed'); }
  else if (t.hasAttribute('data-leave')) { store.set({}); ME = {}; location.hash = ''; location.reload(); }
});

/* what they love: asked in context, never required */
const LOVES = ['Music', 'Grandkids', 'Old photos', 'Cooking', 'Faith', 'Garden', 'Sports', 'Pets', 'Travel', 'Dancing'];
function openLoves() {
  const cn = F.parent.callName; const picked = new Set(F.parent.loves || []);
  const extra = [...picked].filter((x) => !LOVES.includes(x));
  const wrap = document.createElement('div'); wrap.className = 'sheet-wrap';
  wrap.innerHTML = `<div class="scrim" data-close></div><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="lvT"><div class="grab"></div>
   <h2 id="lvT" class="q" style="margin:4px 0 6px">What does ${esc(cn)} love?</h2><p class="hint" style="margin:0 0 16px">Pick a few. I’ll suggest small moments to share.</p>
   <div class="chips">${[...LOVES, ...extra].map((o) => `<button class="chip" data-chip="${esc(o)}" aria-pressed="${picked.has(o)}">${esc(o)}</button>`).join('')}<button class="chip" data-other aria-pressed="false">Something else…</button></div>
   <input class="field-big" id="loveOther" placeholder="Type it, e.g. Fishing" maxlength="30" hidden style="margin-top:12px">
   <div class="ob-foot"><button class="btn btn-primary chunky btn-block" data-save>Save</button><button class="btn btn-link" data-skip>Skip</button></div></div>`;
  document.body.appendChild(wrap); app.inert = true;
  const close = () => { wrap.remove(); app.inert = false; };
  wrap.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  wrap.addEventListener('click', async (e) => {
    const t = e.target;
    if (t.closest('[data-close]')) return close();
    const chip = t.closest('[data-chip]');
    if (chip) { haptic(8); const v = chip.dataset.chip; picked.has(v) ? picked.delete(v) : picked.add(v); chip.setAttribute('aria-pressed', picked.has(v)); return; }
    if (t.closest('[data-other]')) { const i = wrap.querySelector('#loveOther'); i.hidden = false; t.closest('[data-other]').setAttribute('aria-pressed', 'true'); i.focus(); return; }
    if (t.closest('[data-skip]')) { ME.lovesSkip = true; store.set(ME); close(); renderFamily(); return; }
    if (t.closest('[data-save]')) {
      const other = wrap.querySelector('#loveOther').value.trim(); if (other) picked.add(other);
      try { F = await postJSON(`/api/families/${ME.code}/loves`, { loves: [...picked] }); close(); renderFamily(); toast(picked.size ? 'Thanks! Ideas are on your storyline.' : 'Saved'); }
      catch (err) { toast(err.message, 'eye'); }
    }
  });
}

/* one moment, and an album of ${ALBUM} */
function simpleSheet(html, onClick) {
  const ret = document.activeElement; const wrap = document.createElement('div'); wrap.className = 'sheet-wrap';
  wrap.innerHTML = `<div class="scrim" data-close></div><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="ssT"><div class="grab"></div>${html}</div>`;
  document.body.appendChild(wrap); app.inert = true;
  const close = () => { wrap.remove(); app.inert = false; ret && ret.focus && ret.focus(); };
  wrap.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  wrap.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) return close(); onClick && onClick(e, close); });
  const b = wrap.querySelector('.sheet [aria-label=Close]'); b && b.focus();
  return close;
}
const sheetHead = (title) => `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px"><h2 id="ssT" style="font-size:20px;font-weight:700;margin:0">${title}</h2><button class="btn btn-icon" data-close aria-label="Close">${ic('x')}</button></div>`;
function openMemory(id) {
  const m = F.memories.find((x) => x.id === id); if (!m) return; const r = reactionsFor(m.id)[0]; const by = memberById(m.from); const cn = F.parent.callName;
  simpleSheet(`${sheetHead(esc(m.caption || (m.kind === 'video' ? 'A video' : 'A photo')))}
   <div class="mem-big">${m.kind === 'video' ? `<video src="${m.url}" controls playsinline></video>` : `<img src="${m.url}" alt="">`}</div>
   <div class="meta"><span>From <b>${by.id === ME.memberId ? 'you' : esc(by.name)}</b></span><span><b>${dayLabel(m.sentAt)}</b>, ${fmtT(m.sentAt)}</span></div>
   <div style="margin:10px 0 14px">${pill(m.status)}</div>
   ${r ? `<button class="btn btn-primary chunky btn-block" data-watch="${r.id}">${ic('play')}Watch ${esc(cn)}’s reaction · ${len(r.len)}</button>` : ''}
   <button class="btn btn-secondary btn-block" data-close style="margin-top:10px">Done</button>`,
  (e, close) => { const w = e.target.closest('[data-watch]'); if (w) { close(); openReaction(w.dataset.watch); } });
}
function openAlbum(k) {
  const set = albumSet(F, k); if (set.length < ALBUM) return; const cn = F.parent.callName; const n = set.filter((m) => reactionsFor(m.id)[0]).length;
  simpleSheet(`${sheetHead(`Album ${k}`)}
   <p class="tl-m" style="margin:0 0 12px">${ALBUM} moments · ${shortDate(set[0].sentAt)} – ${shortDate(set[ALBUM - 1].sentAt)} · ${n} ${n === 1 ? 'reaction' : 'reactions'} from ${esc(cn)}</p>
   <div class="alb-grid">${set.map((m) => { const r = reactionsFor(m.id)[0]; return `<button class="alb-tile" data-open="${m.id}"><span class="alb-pic">${mediaTag(m)}${r ? `<span class="alb-heart" aria-label="${esc(cn)} reacted">${ic('heart')}</span>` : ''}</span>
     <b>${esc(m.caption || (m.kind === 'video' ? 'A video' : 'A photo'))}</b><span class="s">${shortDate(m.sentAt)} · ${fmtT(m.sentAt)}</span></button>`; }).join('')}</div>
   <button class="btn btn-secondary btn-block" data-close style="margin-top:14px">Done</button>`,
  (e, close) => { const t = e.target.closest('[data-open]'); if (t) { close(); openMemory(t.dataset.open); } });
}

/* reaction sheet */
let sheetRet = null;
function openReaction(id) {
  const r = F.reactions.find((x) => x.id === id); if (!r) return; const m = F.memories.find((x) => x.id === r.memoryId); const cn = F.parent.callName;
  sheetRet = document.activeElement;
  const wrap = document.createElement('div'); wrap.className = 'sheet-wrap';
  wrap.innerHTML = `<div class="scrim" data-close></div><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="shT"><div class="grab"></div>
   <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px"><h2 id="shT" style="font-size:17px;font-weight:600;margin:0">${esc(cn)} watching ${esc((m && m.caption) || 'your memory')}</h2><button class="btn btn-icon" data-close aria-label="Close">${ic('x')}</button></div>
   <div class="player"><video src="${r.url}" controls autoplay playsinline></video>${m ? `<div class="inset">${mediaTag(m)}</div>` : ''}</div>
   <div class="meta"><span><b>${dayLabel(r.at)}</b>, ${fmtT(r.at)}</span><span>Length <b>${len(r.len)}</b></span></div>
   <p class="tl-m">Only your family can see this clip.</p><div class="cfm"></div>
   <div style="display:flex;flex-wrap:wrap;gap:4px"><button class="btn btn-link" data-hide>${m && m.hidden ? `Show ${esc(cn)} this again` : `Don’t show ${esc(cn)} this again`}</button><button class="btn btn-link" style="color:var(--error-fg)" data-del>Delete clip</button></div>
   <button class="btn btn-secondary btn-block" data-close style="margin-top:8px">Done</button></div>`;
  document.body.appendChild(wrap); app.inert = true;
  const close = () => { wrap.remove(); app.inert = false; sheetRet && sheetRet.focus && sheetRet.focus(); };
  wrap.querySelector('.sheet [aria-label=Close]').focus();
  wrap.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  wrap.addEventListener('click', async (e) => {
    const t = e.target;
    if (t.closest('[data-close]')) return close();
    if (t.closest('[data-hide]') && m) { await postJSON(`/api/families/${ME.code}/memories/${m.id}/status`, { status: 'hidden', hidden: !m.hidden }); close(); toast(m.hidden ? `${cn} can see it again` : `${cn} won’t see this again`, 'eye'); }
    if (t.closest('[data-del]')) { wrap.querySelector('.cfm').innerHTML = `<div class="confirm" role="alert"><span>Delete this clip? It can’t be undone.</span><div><button class="btn btn-secondary" data-keep>Keep it</button><button class="btn btn-danger" data-yes>Delete clip</button></div></div>`; wrap.querySelector('[data-keep]').focus(); }
    if (t.closest('[data-keep]')) { wrap.querySelector('.cfm').innerHTML = ''; wrap.querySelector('[data-del]').focus(); }
    if (t.closest('[data-yes]')) { await api(`/api/families/${ME.code}/reactions/${r.id}`, { method: 'DELETE' }); sheetRet = null; close(); toast('Clip deleted'); }
  });
}

/* ---------- camera (family) ---------- */
let cam = null;
async function openCamera(facing = 'environment') {
  closeCamera(true);
  const cn = F.parent.callName; const loves = F.parent.loves || [];
  const el = document.createElement('div'); el.className = 'cam'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Camera');
  el.innerHTML = `<video id="cv" playsinline muted autoplay class="${facing === 'user' ? 'mirror' : ''}"></video>
   <div class="cam-top"><button class="cam-btn" data-c="close" aria-label="Close camera">${ic('x')}</button><button class="cam-btn" data-c="flip" aria-label="Switch camera">${ic('flip')}</button></div>
   <div class="cam-hint" id="camHint">Tap for photo · hold for video</div>
   <div class="cam-bottom"><div class="cam-opt"><label class="cam-btn" aria-label="Choose from library" style="cursor:pointer">${ic('image')}<input type="file" accept="image/*,video/*" class="sr" id="lib"></label><span aria-hidden="true">Library</span></div>
    <button class="shutter" id="shut" aria-label="Take photo. Hold to record video."><svg viewBox="0 0 84 84"><circle cx="42" cy="42" r="39" fill="none" style="stroke:var(--brick)" stroke-width="5" stroke-dasharray="245" stroke-dashoffset="245" id="ring"/></svg><i></i></button>
    <div class="cam-opt"><label class="cam-btn" aria-label="Use the phone’s camera app" style="cursor:pointer">${ic('camera')}<input type="file" accept="image/*,video/*" capture="environment" class="sr" id="nat"></label><span aria-hidden="true">Phone camera</span></div></div>`;
  document.body.appendChild(el); app.inert = true;
  cam = { el, facing, stream: null, blob: null, rec: null }; const me = cam;
  // Photos and videos from the phone's own camera app or the library go through the same review and send.
  // Attached before the camera starts, so a pick made while the permission prompt is open still works.
  const pick = async (e) => { const file = e.target.files[0]; if (!file) return;
    const isVideo = file.type.startsWith('video') || /\.(mov|mp4|m4v|webm|3gp)$/i.test(file.name || '');
    if (file.size > (CLOUDMODE ? 50 : 300) * 1024 * 1024) { const h = el.querySelector('#camHint'); if (h) h.textContent = CLOUDMODE ? 'That video is too big to send. Try one under 20 seconds.' : 'That video is too big to send. Try one under a minute.'; return; }
    if (isVideo) return review(file, 'video');
    review(await shrinkPhoto(file), 'photo'); };
  el.querySelector('#lib').addEventListener('change', pick); el.querySelector('#nat').addEventListener('change', pick);
  const shut = el.querySelector('#shut'); let holdT = 0, recording = false, t0 = 0, raf = 0;
  const startRec = () => {
    if (!cam.stream || !window.MediaRecorder) return; recording = true; haptic(15); shut.classList.add('is-rec');
    const mime = pickMime(true); const chunks = []; const rec = new MediaRecorder(cam.stream, mime ? { mimeType: mime } : undefined); cam.rec = rec;
    rec.ondataavailable = (ev) => ev.data.size && chunks.push(ev.data);
    rec.onstop = () => { const type = (rec.mimeType || mime || 'video/mp4').split(';')[0]; review(new Blob(chunks, { type }), 'video'); };
    rec.start(250); t0 = performance.now();
    window.addEventListener('pointerup', stopRec, { once: true });
    const ring = el.querySelector('#ring'); const tag = document.createElement('div'); tag.className = 'rec-time'; el.appendChild(tag);
    const tick = () => { const s = (performance.now() - t0) / 1000; ring.style.strokeDashoffset = 245 - 245 * Math.min(1, s / 30); tag.textContent = len(s); if (s >= 30) return stopRec(); raf = requestAnimationFrame(tick); }; tick();
  };
  const stopRec = () => { if (!recording) return; recording = false; cancelAnimationFrame(raf); shut.classList.remove('is-rec'); el.querySelector('.rec-time')?.remove(); try { cam.rec.stop(); } catch {} };
  shut.addEventListener('pointerdown', (e) => { e.preventDefault(); holdT = setTimeout(startRec, 300); });
  const up = () => { if (recording) return stopRec(); clearTimeout(holdT); holdT = 0; snapPhoto(); };
  shut.addEventListener('pointerup', up);
  shut.addEventListener('pointercancel', () => { clearTimeout(holdT); stopRec(); });
  shut.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); snapPhoto(); } });
  shut.addEventListener('contextmenu', (e) => e.preventDefault());
  el.addEventListener('click', (e) => { const c = e.target.closest('[data-c]'); if (!c) return; haptic(8);
    if (c.dataset.c === 'close') closeCamera(); if (c.dataset.c === 'flip') openCamera(cam.facing === 'user' ? 'environment' : 'user'); if (c.dataset.c === 'retake') openCamera(cam.facing); if (c.dataset.c === 'send') sendMemory(); });
  function snapPhoto() {
    const v = el.querySelector('#cv'); if (!v.videoWidth) return; haptic([8, 30]);
    const c = document.createElement('canvas'); const max = 1600; const sc = Math.min(1, max / Math.max(v.videoWidth, v.videoHeight));
    c.width = v.videoWidth * sc; c.height = v.videoHeight * sc; const x = c.getContext('2d');
    if (cam.facing === 'user') { x.translate(c.width, 0); x.scale(-1, 1); }
    x.drawImage(v, 0, 0, c.width, c.height);
    const flash = document.createElement('div'); flash.style.cssText = 'position:absolute;inset:0;background:#fff;z-index:5;animation:fadeIn .25s reverse forwards'; el.appendChild(flash); setTimeout(() => flash.remove(), 260);
    c.toBlob((b) => review(b, 'photo'), 'image/jpeg', .88);
  }
  function review(blob, kind) {
    cam.blob = blob; cam.kind = kind; if (cam.stream) cam.stream.getTracks().forEach((t) => t.stop());
    const url = URL.createObjectURL(blob);
    el.querySelector('#cv').remove(); el.querySelector('.cam-bottom').remove(); el.querySelector('#camHint').remove(); el.querySelector('[data-c=flip]').style.visibility = 'hidden';
    el.insertAdjacentHTML('afterbegin', kind === 'video' ? `<video class="shot" src="${url}" playsinline autoplay loop controls></video>` : `<img class="shot" src="${url}" alt="Your photo">`);
    el.insertAdjacentHTML('beforeend', `<div class="review"><div class="prompts">${['Thinking of you', 'Remember this?', 'Love you', ...(loves.includes('Grandkids') ? ['Hi from the kids'] : [])].map((p) => `<button data-p="${esc(p)}">${esc(p)}</button>`).join('')}</div>
      <input id="cap" placeholder="Say something to ${esc(cn)} (optional)" maxlength="120" enterkeyhint="send">
      <div class="upl" hidden><i></i></div>
      <div style="display:flex;gap:10px"><button class="btn chunky btn-secondary" data-c="retake" style="flex:none;width:56px;padding:0" aria-label="Retake">${ic('flip')}</button><button class="btn btn-primary chunky btn-block" data-c="send">${ic('send')}Send to ${esc(cn)}</button></div></div>`);
    el.querySelectorAll('[data-p]').forEach((b) => b.addEventListener('click', () => { el.querySelector('#cap').value = b.dataset.p; haptic(8); }));
    el.querySelector('#cap').addEventListener('keydown', (e) => { if (e.key === 'Enter') sendMemory(); });
  }
  // The camera starts last, once every button works, so Library and Phone camera work while the permission prompt is open.
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: facing }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: true })
      .catch(() => navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: facing } }, audio: false }));
    // The camera finished starting after the camera closed or a library/phone-camera pick: turn it straight off.
    if (cam !== me || me.blob) { stream.getTracks().forEach((t) => t.stop()); return; }
    cam.stream = stream; const v = el.querySelector('#cv'); v.srcObject = stream; await v.play().catch(() => {});
  } catch (e) { if (cam !== me || me.blob) return; el.querySelector('#camHint').textContent = camHelp(e) + ' You can still use Phone camera or Library below.'; }
}
function closeCamera(silent) { if (!cam) return; try { cam.rec && cam.rec.state === 'recording' && cam.rec.stop(); } catch {} if (cam.stream) cam.stream.getTracks().forEach((t) => t.stop()); cam.el.remove(); cam = null; app.inert = false; }
function sendMemory() {
  if (!cam || !cam.blob || cam.sending) return; cam.sending = true;
  const el = cam.el; const btn = el.querySelector('[data-c=send]'); btn.disabled = true; btn.lastChild.textContent = 'Sending…';
  const bar = el.querySelector('.upl'); bar.hidden = false;
  const cap = el.querySelector('#cap').value; const before = F.streak.days; const count0 = F.memories.length; const firstToday = !F.streak.sharedToday;
  const blob = cam.blob, type = blob.type || (cam.kind === 'video' ? 'video/mp4' : 'image/jpeg');
  const fail = (msg) => { if (!cam) return; cam.sending = false; btn.disabled = false; btn.lastChild.textContent = 'Try again'; bar.hidden = true; toast(msg || 'Couldn’t send. Check the connection and try again.', 'eye'); haptic([30, 30, 30]); };
  // Network drops and server hiccups retry by themselves (3 tries); other errors stop and say why.
  let ready = null; // cloud: the file goes to storage once; retries only repeat the small request
  const attempt = async (n) => {
  const prog = (e) => { if (e.lengthComputable) bar.firstChild.style.width = (e.loaded / e.total * 100) + '%'; };
  const retry = () => { if (n < 3 && cam) { btn.lastChild.textContent = 'Retrying…'; bar.firstChild.style.width = '0%'; setTimeout(() => attempt(n + 1), 1000 * n); return true; } return false; };
  if (!ready) { try { ready = await mediaBody(blob, type, prog); } catch (e) { if (/^upload 4/.test(e.message)) return fail('That file is too big to send. Try a shorter one.'); if (!retry()) fail(); return; } }
  if (!cam || cam.el !== el) return; // camera closed or retaken while the file was uploading: do not send it
  const xhr = new XMLHttpRequest();
  xhr.open('POST', `/api/families/${ME.code}/memories?memberId=${encodeURIComponent(ME.memberId)}&caption=${encodeURIComponent(cap)}`);
  xhr.setRequestHeader('Content-Type', ready.type);
  if (!CLOUDMODE) xhr.upload.onprogress = prog;
  xhr.onload = () => {
    if (xhr.status >= 500 && retry()) return;
    if (xhr.status >= 300) { let m; try { m = JSON.parse(xhr.responseText).error; } catch {} return fail(m); }
    kick(); if (cam && cam.el === el) closeCamera(); famTab = 'story'; haptic([10, 40, 10]);
    const burst = document.createElement('div'); burst.className = 'sent-burst';
    const streakNow = firstToday ? before + 1 : before;
    burst.innerHTML = `<div>${firstToday && streakNow > 1 ? `<span class="streak" style="height:56px;font-size:24px;padding:0 18px">${ic('flame')}${streakNow}</span><span>${streakNow}-day streak!</span>` : `${ic('check')}<span>Sent to ${esc(F.parent.callName)}</span>`}</div>`;
    const albumNo = (count0 + 1) % ALBUM === 0 ? (count0 + 1) / ALBUM : 0;
    if (albumNo) burst.innerHTML = `<div>${ic('image')}<span>Album ${albumNo} unlocked!</span></div>`;
    document.body.appendChild(burst); if (firstToday || albumNo) confetti(albumNo ? 120 : 60); setTimeout(() => burst.remove(), albumNo ? 2200 : 1600);
    if (albumNo) setTimeout(() => toast(`Album ${albumNo} is ready: your last ${ALBUM} moments`, 'image', { label: 'Open', fn: () => openAlbum(albumNo) }), 2300);
  };
  xhr.onerror = () => { if (!retry()) fail(); };
  xhr.send(ready.body);
  };
  attempt(1);
}
// Library photos are shrunk to 1600 px JPEG like camera photos, so big phone pictures send fast. Falls back to the original file.
async function shrinkPhoto(file) {
  if (!/^image\/(jpeg|png|webp|heic|heif)$/.test(file.type)) return file;
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const sc = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * sc); c.height = Math.round(bmp.height * sc);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height); bmp.close && bmp.close();
    const b = await new Promise((res) => c.toBlob(res, 'image/jpeg', .88));
    return b && b.size < file.size ? b : file;
  } catch { return file; }
}

/* ---------- parent screen ---------- */
const PS = { started: false, state: 'home', mid: null, rec: null, stream: null, chunks: [], t0: 0, timers: [] };
let wake = null, actx = null;
const REL = { Daughter: 'Your daughter', Son: 'Your son', Grandchild: 'Your grandchild', Partner: 'Your partner' };
// The parent's one key: brick rounded square on a solid base, the ii glyph in ivory, the word underneath.
const keyBtn = (word, attrs = '', glyph = mark(BRAND.ivory, BRAND.ivory)) => `<div class="key-wrap"><button class="key" ${attrs} aria-label="${esc(word)}"><span class="face">${glyph}</span></button><p class="key-word" aria-hidden="true">${esc(word)}</p></div>`;
const tick = '<svg viewBox="0 0 24 24" fill="none" stroke="#FBF6EE" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const sentence = (m) => { const b = memberById(m.from); const r = REL[b.relation]; return `${r ? r + ' ' : ''}${b.name} sent you ${m.kind === 'video' ? 'a video' : 'a photo'}`; };
const nextNew = () => F.memories.filter((m) => (m.status === 'unseen' || (m.status === 'watching' && !(PS.finished && PS.finished.has(m.id)))) && !m.hidden).sort((a, b) => a.sentAt - b.sentAt)[0];
// When nothing is new: one still photo the family already shared, the same for a whole hour. No slideshow, no motion.
const homePhoto = () => { const ps = F.memories.filter((x) => x.kind === 'photo' && !x.hidden && (x.status === 'reacted' || x.status === 'seen')).sort((a, b) => a.sentAt - b.sentAt);
  return ps.length ? ps[Math.floor(Date.now() / 3600000) % ps.length] : null; };
// The key's other signals beyond colour and shape: a soft sound and a vibration.
function tapSound() { try { if (!actx) return; const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.value = 523.25;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + .25); o.connect(g).connect(actx.destination); o.start(t); o.stop(t + .3); } catch {} }
const favourite = () => F.memories.filter((m) => m.status === 'reacted' && !m.hidden).sort((a, b) => b.sentAt - a.sentAt)[0];
async function keepAwake() { try { wake = await navigator.wakeLock?.request('screen'); } catch {} }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && PS.started) keepAwake(); });
function chime() { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); const t = actx.currentTime;
  [[659.25, 0], [880, .18]].forEach(([fq, d]) => { const o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.value = fq; g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(.18, t + d + .03); g.gain.exponentialRampToValueAtTime(.001, t + d + 1.2); o.connect(g).connect(actx.destination); o.start(t + d); o.stop(t + d + 1.3); }); } catch {} }
async function parentApp() {
  stopPreview(); parentMode(true); connect('parent');
  if (!F) { try { F = await api(`/api/families/${ME.code}`); } catch (e) { app.innerHTML = `<div class="sn"><div class="sn-mid"><p class="sn-say">Your screen will be ready in a moment</p></div></div>`; setTimeout(() => { if (ME.role === 'parent' && location.hash.startsWith('#parent')) parentApp(); }, 5000); return; } }
  onFamily = () => { if (PS.state === 'home' && PS.started) renderParent(); };
  onEvent = (e) => { if (e.type === 'memory:new' && PS.started) { chime(); haptic([20, 80, 20]); if (PS.state === 'home' || PS.state === 'done') { PS.state = 'home'; renderParent(true); } } };
  if (!PS.started) {
    const cn = F.parent.callName;
    app.innerHTML = `<div class="sn"><div class="start-screen"><p class="sn-say">${esc(F.parent.name)}’s screen</p>${keyBtn('Tap to start', 'id="go"')}<p class="sn-hint">Tap once to turn on sound</p></div></div>`;
    $('#go').addEventListener('click', () => { startParent(); renderParent(); }, { once: true });
    return;
  }
  renderParent();
}
// Runs inside a tap: browsers only allow sound and the wake lock after the person touches the screen.
function startParent() {
  PS.started = true; keepAwake();
  // Once a minute: keep the date line and the evening warmth current while nothing is playing.
  clearInterval(PS.tick); PS.tick = setInterval(() => { if (ME.role !== 'parent') return; parentMode(true); if (PS.state === 'home') renderParent(); }, 60000);
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume();
    const b = actx.createBuffer(1, 1, 22050), s = actx.createBufferSource(); s.buffer = b; s.connect(actx.destination); s.start(0);
  } catch {}
}
const clearTimers = () => { PS.timers.forEach(clearTimeout); PS.timers = []; };
function dayLine() { const n = new Date(); return `<div class="sn-day"><b>${n.toLocaleDateString([], { weekday: 'long' })}</b>${partOfDay()[0].toUpperCase() + partOfDay().slice(1)} · ${n.toLocaleDateString([], { month: 'long', day: 'numeric' })}</div>`; }
function renderParent(arrive) {
  clearTimers();
  const m = nextNew(); const fav = favourite(); const by = m && memberById(m.from);
  const still = !m && homePhoto(); const fresh = still && still.id !== PS.stillId; PS.stillId = still ? still.id : null;
  app.innerHTML = `<div class="sn">${dayLine()}<div class="sn-mid">
    ${still ? `<div class="sn-still ${fresh ? 'fade-in' : ''}"><img src="${still.url}" alt=""></div>` : !m ? `<div class="sn-friend">${kin('happy', 'kin-xl')}</div>` : `<div class="orb ${m ? 'new' : ''} ${arrive ? 'arrive' : ''}"><div class="core">${m ? (by.avatar ? `<img src="${by.avatar}" alt="">` : `<span class="ini" aria-hidden="true">${esc(by.name[0])}</span>`) : ic('heart')}</div></div>`}
    <p class="sn-say">${m ? esc(sentence(m)) : `Good ${partOfDay()}, ${esc(F.parent.name)}`}</p>
   </div>
   ${m || fav ? `<div>${keyBtn(m ? 'Tap to see' : 'Tap for a memory', `data-p="${m ? m.id : fav.id}"`)}${!F.paused ? `<p class="sn-hint">${esc(m ? by.name : 'Your family')} will see your face and hear your voice</p>` : ''}</div>` : ''}</div>`;
  const b = app.querySelector('[data-p]'); if (b) b.addEventListener('click', () => watch(b.dataset.p), { once: true });
  if (arrive && m) say(sentence(m));
}
async function watch(mid) {
  if (PS.state !== 'home') return; PS.state = 'starting'; PS.mid = mid; haptic(10); tapSound();
  const m = F.memories.find((x) => x.id === mid); const by = memberById(m.from);
  const told = postJSON(`/api/families/${ME.code}/memories/${mid}/status`, { status: 'watching' }).catch(() => null);
  const rel = (REL[by.relation] || '').toLowerCase();
  // Draw the view inside the tap, with the memory hidden until the camera is rolling, so the first look is captured.
  app.innerHTML = `<div class="sn"><div class="sn-view"><div class="stage pending">
    ${m.kind === 'video' ? `<video id="mv" src="${m.url}" playsinline preload="auto"></video>` : `<img id="mi" src="${m.url}" alt="">`}</div></div>
    <div><button class="big sec wait" data-done aria-hidden="true" tabindex="-1">${ic('square')}I’m done</button></div></div>`;
  const v = $('#mv');
  // iPhone only allows a video to play with sound if play() starts inside the tap: start it now, pause until the camera is ready.
  if (v) { v.muted = false; const p = v.play(); if (p) p.then(() => { if (PS.state === 'starting') v.pause(); }).catch(() => {}); }
  let capturing = false;
  // Cloud: news of "pause recording" can be a second late here, so take the server's word before the camera starts.
  if (CLOUDMODE) { const r = await told; if (r && typeof r.paused === 'boolean') F.paused = r.paused; }
  if (!F.paused) {
    try { PS.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 960 } }, audio: true });
      const mime = pickMime(true); PS.chunks = []; PS.rec = new MediaRecorder(PS.stream, mime ? { mimeType: mime } : undefined);
      PS.rec.ondataavailable = (e) => e.data.size && PS.chunks.push(e.data); PS.rec.start(500); PS.t0 = Date.now(); capturing = true; }
    catch (e) { if (PS.stream) PS.stream.getTracks().forEach((t) => t.stop()); PS.stream = null; PS.rec = null; }
  }
  PS.state = 'playing';
  const stage = app.querySelector('.stage');
  // The camera bar sits above the memory, never on top of it. On: the person sees their own live picture, the words
  // and a clock of how long the camera has been on. Off (recording paused, or the camera would not start): it says so.
  if (capturing) {
    stage.classList.add('recording');
    stage.insertAdjacentHTML('beforebegin', '<div class="cam-bar on"><video class="cam-me" muted playsinline autoplay aria-label="You, on camera now"></video><div class="rec" role="status">Camera and sound on</div><span class="cam-time" role="timer" aria-label="Camera on for">0:00</span></div>');
    const me = app.querySelector('.cam-me'); me.muted = true; /* they must never hear their own microphone */ me.srcObject = PS.stream; me.play().catch(() => {});
    const clock = app.querySelector('.cam-time');
    PS.timers.push(setInterval(() => { const s = Math.floor((Date.now() - PS.t0) / 1000); clock.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }, 500));
  } else stage.insertAdjacentHTML('beforebegin', `<div class="cam-bar off" role="status"><span class="cam-me">${ic('camOff')}</span><div class="cam-say">Camera off</div></div>`);
  stage.classList.remove('pending');
  const done = app.querySelector('[data-done]');
  done.addEventListener('click', () => finishWatch(), { once: true });
  // "I'm done" ends the watching and the recording whenever they like. It waits 3 s so a shaky double tap on
  // "Tap to see" cannot end the clip at once.
  PS.timers.push(setTimeout(() => { done.classList.remove('wait'); done.removeAttribute('aria-hidden'); done.removeAttribute('tabindex'); }, 3000));
  PS.timers.push(setTimeout(() => finishWatch(), 120000));
  if (v) {
    try { v.currentTime = 0; } catch {}
    v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
    v.addEventListener('ended', () => PS.timers.push(setTimeout(finishWatch, 2500)), { once: true });
    v.addEventListener('error', () => PS.timers.push(setTimeout(finishWatch, 4000)), { once: true });
  } else PS.timers.push(setTimeout(finishWatch, 12000));
}
// Uploads a blob, retrying network errors and server hiccups with backoff (1, 2, 4, 8 s).
async function uploadRetry(url, blob, tries = 5) {
  let lastErr = 'Couldn’t send. Check the connection and try again.'; let p = null;
  for (let i = 0; i < tries; i++) {
    try {
      p = p || await mediaBody(blob);
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': p.type }, body: p.body });
      const j = await r.json().catch(() => ({}));
      if (r.ok) { kick(); return j; }
      lastErr = j.error || lastErr;
      if (r.status < 500 && r.status !== 408 && r.status !== 429) break;
    } catch {}
    if (i < tries - 1) await new Promise((res) => setTimeout(res, 1000 * 2 ** i));
  }
  throw new Error(lastErr);
}
async function finishWatch() {
  if (PS.state !== 'playing') return; PS.state = 'ending'; clearTimers();
  const m = F.memories.find((x) => x.id === PS.mid); const by = memberById(m.from);
  (PS.finished = PS.finished || new Set()).add(m.id); // its clip may still be uploading: never offer it again as new
  const v = $('#mv'); if (v) v.pause();
  let captured = false;
  if (PS.rec) {
    const rec = PS.rec, secs = (Date.now() - PS.t0) / 1000;
    // If the phone already ended the recording (a call came in, another app took the camera), "stop" has fired and
    // will not fire again: finish with what was recorded. A 2 s safety net covers a stop event that never arrives.
    const blob = await new Promise((res) => { const fin = () => res(new Blob(PS.chunks, { type: (rec.mimeType || 'video/mp4').split(';')[0] })); if (rec.state === 'inactive') return fin(); rec.onstop = fin; try { rec.stop(); } catch { res(null); } setTimeout(fin, 2000); });
    PS.stream.getTracks().forEach((t) => t.stop()); PS.rec = null; PS.stream = null;
    if (blob && blob.size) { captured = true;
      uploadRetry(`/api/families/${ME.code}/memories/${m.id}/reactions?len=${secs.toFixed(1)}`, blob)
        .catch(() => postJSON(`/api/families/${ME.code}/memories/${m.id}/status`, { status: 'seen' }).catch(() => {})); }
    else postJSON(`/api/families/${ME.code}/memories/${m.id}/status`, { status: 'seen' }).catch(() => {});
  } else postJSON(`/api/families/${ME.code}/memories/${m.id}/status`, { status: 'seen' }).catch(() => {});
  m.status = captured ? 'reacted' : (m.status === 'reacted' ? 'reacted' : 'seen');
  PS.state = 'done';
  const home = () => { if (PS.state !== 'done') return; PS.state = 'home'; renderParent(); };
  if (!captured) { home(); return; }
  // Shared: a flat tick and who it went to. Nothing to tap; home comes back by itself.
  app.innerHTML = `<div class="sn">${dayLine()}<div class="sn-mid"><div class="key static shared-mark">${tick}</div><p class="sn-say">Shared with <span class="key-word">${esc(by.name)}</span></p></div></div>`;
  PS.timers.push(setTimeout(home, 3000));
}

route();
})();
