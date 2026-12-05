// Cuts the recordings from record-demo.js into a ~30 s captioned teaser (1920×1080, silent).
// Run: node devpost/make-demo.js <recDir> <out.mp4>
const { chromium } = require('@playwright/test');
const { execFileSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const [REC, OUTFILE] = process.argv.slice(2).map((p) => path.resolve(p));
const TMP = path.join(REC, 'edit'); fs.mkdirSync(TMP, { recursive: true });
const B = JSON.parse(fs.readFileSync(path.join(REC, 'beats.json')));
const fam = (k, d = 0) => (B[k] - B.t0.family) / 1000 + d;
const par = (k, d = 0) => (B[k] - B.t0.parent) / 1000 + d;
const ff = (args) => execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...args], { stdio: 'inherit' });

// Brand: the parent screen's warm field and ink (BRAND_cognii.md), the app's system font.
const BG = '#FBF6EE', INK = '#1F1A16', INK2 = '#3A3029', BRICK = '#742A16';
const HERO = { x: 1000, y: 90, w: 675, h: 900 }, INSET = { w: 190, h: 253 };
const PH = { w: 388, h: 840, y: 92 }, L = { x: 980 }, R = { x: 1432 }, BEZ = 12, FADE = 0.35;

// A segment shows both phones in sync from a moment in time (wall clock), with one caption.
const at = (k, d = 0) => ({ f: fam(k, d), p: par(k, d) });
const SEGS = [
  { card: 'title', dur: 2.6 },
  { ...at('camera', 0.4), dur: 5.4, dim: 'right', step: 'Share', text: 'Maya snaps a moment from Dad’s garden.' },
  { ...at('arrived', 0.1), dur: 3.4, dim: 'left', step: 'Arrive', text: 'Dad’s screen chimes with her face. One sentence, one big button.' },
  { ...at('recording', 0.2), dur: 5.2, dim: null, step: 'React', text: 'His camera runs only while the memory plays, and it always says so.' },
  { ...at('parentDone', 0.3), dur: 2.0, dim: 'right', step: 'Feel', text: 'Seconds later, Maya’s phone lights up: “Dad reacted.”' },
  { hero: 1.0, dur: 5.6, step: 'Feel', text: 'She sees how he felt. A photo frame never could.' },
  { card: 'end', dur: 3.6 },
];

const font = `'SF Pro Display','Helvetica Neue',Helvetica,Arial,sans-serif`;
const page = (body) => `<html><body style="margin:0;width:1920px;height:1080px;font-family:${font};-webkit-font-smoothing:antialiased;color:${INK};background:transparent;position:relative;overflow:hidden">${body}</body></html>`;
const phoneBox = (x, cls = '') => `<div style="position:absolute;left:${x - BEZ}px;top:${PH.y - BEZ}px;width:${PH.w}px;height:${PH.h}px;border:${BEZ}px solid #16120F;border-radius:${46 + BEZ}px;${cls}"></div>`;
const label = (x, t) => `<div style="position:absolute;left:${x}px;top:${PH.y + PH.h + 26}px;width:${PH.w}px;text-align:center;font-size:22px;font-weight:600;color:${INK2}">${t}</div>`;
const dimBox = (x) => `<div style="position:absolute;left:${x}px;top:${PH.y}px;width:${PH.w}px;height:${PH.h}px;border-radius:46px;background:${BG};opacity:.62"></div>`;
const logo = `<span style="display:inline-flex;align-items:center;gap:14px"><span style="width:44px;height:44px;border-radius:50%;background:${BRICK};display:inline-grid;place-items:center"><svg width="22" height="22" viewBox="0 0 24 24" fill="#fff"><path d="M12 21s-7.5-4.6-9.5-9.2C1 8.2 3.4 4.5 7 4.5c2 0 3.6 1.1 5 2.8 1.4-1.7 3-2.8 5-2.8 3.6 0 6 3.7 4.5 7.3C19.5 16.4 12 21 12 21z"/></svg></span><b style="font-size:34px;letter-spacing:-.5px">Cognii</b></span>`;

(async () => {
  const browser = await chromium.launch();
  const pg = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const caption = (s, i) => shot(`<div style="position:absolute;left:130px;top:0;bottom:0;width:720px;display:flex;flex-direction:column;justify-content:center">
      <div style="margin-bottom:44px">${logo}</div>
      <div style="font-size:24px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:${BRICK};margin-bottom:18px">${s.step}</div>
      <div style="font-size:60px;font-weight:700;letter-spacing:-1.5px;line-height:1.12">${s.text}</div></div>`, path.join(TMP, `cap${i}.png`));
  const shot = async (html, file, omit = true) => { await pg.setContent(page(html)); await pg.screenshot({ path: file, omitBackground: omit }); return file; };

  await shot(`<div style="position:absolute;inset:0;background:${BG}"></div>${label(L.x, 'Maya’s phone')}${label(R.x, 'Dad’s screen')}`, path.join(TMP, 'bg.png'), false);
  const parts = [];
  for (const [i, s] of SEGS.entries()) {
    const out = path.join(TMP, `seg${i}.mp4`); parts.push({ out, dur: s.dur });
    if (s.card) {
      const html = s.card === 'title'
        ? `<div style="position:absolute;inset:0;background:${BG};display:grid;place-items:center;text-align:center"><div>${logo}<div style="font-size:88px;font-weight:700;letter-spacing:-2.5px;line-height:1.05;margin-top:40px">Share a moment.<br>See how they felt.</div><div style="font-size:28px;color:${INK2};margin-top:30px">A memory-care app for families and the parent they love</div></div></div>`
        : `<div style="position:absolute;inset:0;background:${BG};display:grid;place-items:center;text-align:center"><div><div style="font-size:76px;font-weight:700;letter-spacing:-2px;line-height:1.1">Frames show Dad your photos.<br><span style="color:${BRICK}">Cognii shows you Dad.</span></div><div style="margin-top:48px">${logo}</div></div><div style="position:absolute;bottom:40px;left:0;right:0;font-size:18px;color:${INK2}">Real app, running end to end. Camera feeds are simulated with AI-generated stand-ins.</div></div>`;
      const png = await shot(html, path.join(TMP, `card${i}.png`), false);
      ff(['-loop', '1', '-t', String(s.dur), '-i', png, '-vf', `fps=30,format=yuv420p,fade=in:st=0:d=0.5`, '-c:v', 'libx264', '-crf', '16', out]);
      continue;
    }
    const bez = await shot(`${phoneBox(L.x)}${phoneBox(R.x)}${s.dim === 'left' ? dimBox(L.x) : ''}${s.dim === 'right' ? dimBox(R.x) : ''}`, path.join(TMP, `bez${i}.png`));
    const cap = await caption(s, i);
    if (s.hero !== undefined) {
      // Payoff close-up: Dad's actual reaction clip, laid out like the app's player (memory inset top-right).
      const photo = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(__dirname, 'stills', 'moment.jpg')).toString('base64');
      const mask = await shot(`<div style="position:absolute;left:${HERO.x}px;top:${HERO.y}px;width:${HERO.w}px;height:${HERO.h}px;border-radius:36px;box-shadow:0 0 0 3000px ${BG}"></div>
        <img src="${photo}" style="position:absolute;left:${HERO.x + HERO.w - INSET.w - 22}px;top:${HERO.y + 22}px;width:${INSET.w}px;height:${INSET.h}px;object-fit:cover;border:5px solid #fff;border-radius:20px">
        <div style="position:absolute;left:${HERO.x}px;top:${HERO.y + HERO.h + 22}px;width:${HERO.w}px;text-align:center;font-size:22px;font-weight:600;color:${INK2}">Dad’s reaction, as Maya sees it</div>`, path.join(TMP, `mask${i}.png`));
      const vf = `[0]trim=start=${s.hero}:duration=${s.dur},setpts=PTS-STARTPTS,fps=30,scale=${HERO.w}:${HERO.h}:force_original_aspect_ratio=increase,crop=${HERO.w}:${HERO.h}[r];` +
        `color=c=${BG}:s=1920x1080:r=30:d=${s.dur}[bg];[bg][r]overlay=${HERO.x}:${HERO.y}[a];[a][1]overlay[b];` +
        `[2]format=rgba,fade=in:st=0:d=0.45:alpha=1[cp];[b][cp]overlay,format=yuv420p[v]`;
      ff(['-i', path.join(REC, B.reaction), '-loop', '1', '-t', String(s.dur), '-i', mask, '-loop', '1', '-t', String(s.dur), '-i', cap,
        '-filter_complex', vf, '-map', '[v]', '-t', String(s.dur), '-r', '30', '-c:v', 'libx264', '-crf', '16', out]);
      continue;
    }
    const vf = `[1]trim=start=${s.f.toFixed(3)}:duration=${s.dur},setpts=PTS-STARTPTS,fps=30,crop=390:844:0:0,scale=${PH.w}:${PH.h}[fv];` +
      `[2]trim=start=${s.p.toFixed(3)}:duration=${s.dur},setpts=PTS-STARTPTS,fps=30,crop=390:844:0:0,scale=${PH.w}:${PH.h}[pv];` +
      `[0][fv]overlay=${L.x}:${PH.y}[a];[a][pv]overlay=${R.x}:${PH.y}[b];[b][3]overlay[c];` +
      `[4]format=rgba,fade=in:st=0:d=0.45:alpha=1[cp];[c][cp]overlay,format=yuv420p[v]`;
    ff(['-loop', '1', '-t', String(s.dur), '-i', path.join(TMP, 'bg.png'), '-i', path.join(REC, 'family.webm'), '-i', path.join(REC, 'parent.webm'),
      '-loop', '1', '-t', String(s.dur), '-i', bez, '-loop', '1', '-t', String(s.dur), '-i', cap,
      '-filter_complex', vf, '-map', '[v]', '-t', String(s.dur), '-r', '30', '-c:v', 'libx264', '-crf', '16', out]);
  }
  await browser.close();

  // Crossfade the segments together.
  const inputs = parts.flatMap((p) => ['-i', p.out]);
  let chain = '', prev = '[0]', t = 0;
  parts.slice(1).forEach((p, i) => { t += parts[i].dur - FADE; const o = `[x${i}]`;
    chain += `${prev}[${i + 1}]xfade=transition=fade:duration=${FADE}:offset=${t.toFixed(3)}${o};`; prev = o; });
  ff([...inputs, '-filter_complex', chain + `${prev}fade=out:st=${(t + parts.at(-1).dur - 0.6).toFixed(2)}:d=0.6[v]`, '-map', '[v]', '-c:v', 'libx264', '-crf', '18', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUTFILE]);
  console.log('Wrote', OUTFILE);
})();
