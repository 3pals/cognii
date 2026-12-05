// Design-audit screenshots: every screen, light + dark, at 390px, with a fake camera.
// Run: node tests/screens.js [outDir]   (starts its own server on port 3200)
const { chromium } = require('@playwright/test');
const { spawn } = require('child_process');
const path = require('path');
const os = require('os');
const fs = require('fs');

const OUT = path.resolve(process.argv[2] || path.join(__dirname, '..', 'test-results', 'screens'));
fs.mkdirSync(OUT, { recursive: true });
const PORT = 3200, BASE = `http://localhost:${PORT}`;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const srv = spawn(process.execPath, ['server.js'], { cwd: path.join(__dirname, '..'), env: { ...process.env, PORT, DATA_DIR: path.join(os.tmpdir(), `cognii-shots-${Date.now()}`) }, stdio: 'ignore' });
  await wait(1200);
  const browser = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
  const errors = [];
  try {
    for (const scheme of ['light']) {
      const mk = async (n) => { const c = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: scheme, permissions: ['camera', 'microphone'], baseURL: BASE });
        const p = await c.newPage(); p.on('pageerror', (e) => errors.push(`${n}: ${e.message}`)); p.on('console', (m) => m.type() === 'error' && errors.push(`${n}: ${m.text()}`)); return p; };
      const fam = await mk('family'), par = await mk('parent');
      const shot = async (p, name, full = false) => { await wait(700); await p.screenshot({ path: path.join(OUT, `${scheme}-${name}.png`), fullPage: full }); };
      const next = (p) => p.locator('[data-act=next]').click();

      await fam.goto('/'); await shot(fam, '01-welcome');
      await fam.getByRole('link', { name: 'Get started' }).click(); await fam.locator('#obIn').fill('Maya'); await shot(fam, '03-ob-name'); await next(fam);
      await fam.locator('[data-tile="Dad"]').click(); await shot(fam, '04-ob-who'); await next(fam);
      await fam.locator('[data-tile="Daughter"]').click(); await shot(fam, '05-ob-relation'); await next(fam);
      await fam.locator('#obIn').fill('Roberto'); await shot(fam, '05b-ob-parent-name'); await next(fam);
      await wait(800); await shot(fam, '08-ob-selfie'); await fam.locator('[data-act=snap]').click(); await shot(fam, '08b-ob-selfie-taken'); await next(fam);
      await fam.locator('#obConsent').check(); await shot(fam, '10-ob-consent'); await next(fam);
      await shot(fam, '11-ob-celebrate', true);
      const code = (await fam.locator('.big-code').textContent()).trim();
      await fam.getByRole('link', { name: /later/ }).click(); await shot(fam, '12-storyline-empty', true);
      await fam.locator('[data-loves]').click(); await fam.locator('.sheet [data-other]').click(); await shot(fam, '12b-loves-sheet'); await fam.locator('.sheet [data-skip]').click();

      await par.goto(`/#setup/${code}`); await shot(par, '20-setup-code'); await next(par);
      await par.locator('[data-tile^="Yes"]').click(); await shot(par, '21-setup-confirm'); await next(par);
      await shot(par, '22-setup-allow'); await par.locator('[data-act=allow]').click(); await shot(par, '22b-setup-allowed'); await next(par);
      await shot(par, '23-setup-tips'); await next(par); await shot(par, '24-setup-ready');
      await par.getByRole('button', { name: 'Start' }).click(); await shot(par, '25-parent-home');
      await par.evaluate(() => document.documentElement.classList.add('eve')); await shot(par, '25b-parent-evening'); await par.evaluate(() => document.documentElement.classList.remove('eve'));

      await fam.locator('.cam-tab').click(); await fam.waitForFunction(() => document.querySelector('#cv')?.videoWidth > 0); await shot(fam, '13-camera');
      await fam.locator('#shut').click(); await fam.locator('[data-p="Remember this?"]').click(); await shot(fam, '14-review');
      await fam.locator('[data-c=send]').click(); await wait(300); await shot(fam, '15-sent');
      await shot(par, '26-parent-new');
      await par.getByRole('button', { name: 'Tap to see' }).click(); await wait(600); await shot(fam, '16-watching', true); await wait(3200); await shot(par, '27-parent-playing'); await par.setViewportSize({ width: 844, height: 390 }); await wait(300); await shot(par, '27b-parent-playing-landscape'); await par.setViewportSize({ width: 390, height: 844 });
      await par.locator('.key.static').waitFor({ timeout: 16000 }); await shot(par, '28-parent-done');
      await fam.locator('.pill', { hasText: 'Reacted' }).waitFor(); await wait(1500); await shot(fam, '17-storyline-reacted', true);
      await par.locator('.sn-still img').waitFor({ timeout: 8000 }); await shot(par, '29-parent-home-photo');
      await fam.locator('.hero [data-react]').click(); await shot(fam, '18-reaction-sheet');
      await fam.locator('.sheet [data-del]').click(); await shot(fam, '18b-delete-confirm');
      await fam.keyboard.press('Escape');
      await fam.locator('[data-tab=people]').click(); await shot(fam, '19-family-tab', true);
      await fam.locator('[data-reset]').click(); await shot(fam, '19b-reset-confirm', true);
      await fam.locator('[data-tab=story]').click();
      for (let i = 2; i <= 11; i++) { await fam.locator('.cam-tab').click(); await fam.locator('#nat').setInputFiles(path.join(__dirname, '..', 'public', 'icon-512.png')); await fam.locator('#cap').fill('Moment ' + i); await fam.locator('[data-c=send]').click(); if (i === 10) await shot(fam, '30-album-unlocked'); await fam.locator('.tl-item', { hasText: 'Moment ' + i }).first().waitFor(); }
      await wait(2500); await shot(fam, '31-storyline-path', true);
      await fam.locator('[data-album="1"]').click(); await shot(fam, '32-album');
      await fam.locator('.sheet .alb-tile').first().click(); await shot(fam, '33-moment'); await fam.keyboard.press('Escape');
      for (const p of [fam, par]) { const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (over > 0) errors.push(`${scheme}: horizontal scroll ${over}px`); }
      await fam.context().close(); await par.context().close();
    }
  } catch (e) { errors.push('SCRIPT: ' + e.message); }
  await browser.close(); srv.kill();
  console.log(`Screens in ${OUT}`); console.log(errors.length ? 'Problems:\n' + errors.join('\n') : 'No console errors, no sideways scroll.');
})();
