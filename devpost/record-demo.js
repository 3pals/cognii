// Records the core loop on two phone-sized browsers for the Devpost teaser.
// Each browser gets its own fake camera, made from the stills in devpost/stills (make-demo.sh runs the whole pipeline).
// Run: node devpost/record-demo.js <y4mDir> <outDir>   → family.webm, parent.webm, beats.json
const { chromium } = require('@playwright/test');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const [Y4M, OUT] = process.argv.slice(2).map((p) => path.resolve(p));
fs.rmSync(path.join(OUT, 'data'), { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
const PORT = 3300, BASE = `http://localhost:${PORT}`;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const VIEW = { width: 390, height: 844 };
const launch = (cam) => chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', `--use-file-for-fake-video-capture=${path.join(Y4M, cam)}.y4m`, '--autoplay-policy=no-user-gesture-required'] });

(async () => {
  const srv = spawn(process.execPath, ['server.js'], { cwd: path.join(__dirname, '..'), env: { ...process.env, PORT, DATA_DIR: path.join(OUT, 'data') }, stdio: 'ignore' });
  await wait(1200);
  const bSelfie = await launch('family'), bFam = await launch('moment'), bPar = await launch('parent');
  const ctx = (b, rec) => b.newContext({ viewport: VIEW, deviceScaleFactor: 2, colorScheme: 'light', permissions: ['camera', 'microphone'], baseURL: BASE,
    ...(rec ? { recordVideo: { dir: OUT, size: { width: 780, height: 1688 } } } : {}), ...(rec && rec.state ? { storageState: rec.state } : {}) });
  const beats = {};
  try {
    // 1. Onboarding (not recorded): Maya sets up the family; her selfie becomes her face in Dad's orb.
    const c0 = await ctx(bSelfie); const ob = await c0.newPage(); const next = (p) => p.locator('[data-act=next]').click();
    await ob.goto('/'); await ob.getByRole('link', { name: 'Get started' }).click();
    await next(ob); await ob.locator('#obIn').fill('Maya'); await next(ob);
    await ob.locator('[data-tile="Dad"]').click(); await next(ob);
    await ob.locator('[data-tile="Daughter"]').click(); await next(ob);
    await ob.locator('#obIn').fill('Roberto'); await next(ob);
    await ob.locator('[data-tile="Living with dementia"]').click(); await next(ob);
    await ob.locator('[data-chip="Music"]').click(); await ob.locator('[data-chip="Garden"]').click(); await next(ob);
    await wait(1500); await ob.locator('[data-act=snap]').click(); await wait(400); await next(ob);
    await ob.locator('[data-tile="Every day"]').click(); await next(ob);
    await ob.locator('#obConsent').check(); await next(ob);
    const code = (await ob.locator('.big-code').textContent()).trim();
    await ob.getByRole('link', { name: /later/ }).click(); await wait(500);
    const state = await c0.storageState(); await c0.close();

    // 2. Dad's screen, set up and started (recorded; trimmed in the edit).
    const cP = await ctx(bPar, {}); const par = await cP.newPage(); const tP = Date.now();
    await par.goto(`/#setup/${code}`); await next(par);
    await par.locator('[data-tile^="Yes"]').click(); await next(par);
    await par.locator('[data-act=allow]').click(); await next(par); await next(par);
    await par.getByRole('button', { name: 'Start' }).click();

    // 3. Maya's phone (recorded).
    const cF = await ctx(bFam, { state }); const fam = await cF.newPage(); const tF = Date.now();
    await fam.goto('/#family'); await wait(1500);
    const mark = (k) => { beats[k] = Date.now(); };
    mark('start');
    await fam.locator('.cam-tab').click(); await fam.waitForFunction(() => document.querySelector('#cv')?.videoWidth > 0); mark('camera'); await wait(1500);
    await fam.locator('#shut').click(); await wait(700);
    await fam.locator('#cap').pressSequentially('Your tomatoes came up, Dad!', { delay: 45 }); await wait(500);
    mark('send'); await fam.locator('[data-c=send]').click();
    await par.getByRole('button', { name: 'See it' }).waitFor(); mark('arrived'); await wait(3200);
    mark('seeit'); await par.getByRole('button', { name: 'See it' }).click();
    await par.locator('.rec').waitFor(); mark('recording');
    await par.locator('.sn-say', { hasText: 'will see how you felt' }).waitFor({ timeout: 20000 }); mark('parentDone');
    await fam.getByRole('button', { name: 'Watch' }).waitFor({ timeout: 20000 }); mark('toast'); await wait(1600);
    await fam.getByRole('button', { name: 'Watch' }).click(); await fam.locator('.sheet video').waitFor(); mark('sheet');
    await wait(6000); mark('end');

    beats.t0 = { family: tF, parent: tP };
    const vF = fam.video(), vP = par.video();
    await cF.close(); await cP.close();
    fs.renameSync(await vF.path(), path.join(OUT, 'family.webm')); fs.renameSync(await vP.path(), path.join(OUT, 'parent.webm'));
    // Dad's reaction clip, straight from the server, for the close-up in the edit.
    const media = path.join(OUT, 'data', 'media'); const clip = fs.readdirSync(media).filter((f) => /\.(mp4|webm)$/.test(f)).map((f) => path.join(media, f)).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
    fs.copyFileSync(clip, path.join(OUT, 'reaction' + path.extname(clip))); beats.reaction = 'reaction' + path.extname(clip);
    fs.writeFileSync(path.join(OUT, 'beats.json'), JSON.stringify(beats, null, 2));
    console.log('Recorded to', OUT);
  } catch (e) { console.error('FAILED:', e.message); process.exitCode = 1; }
  await Promise.all([bSelfie, bFam, bPar].map((b) => b.close())); srv.kill();
})();
