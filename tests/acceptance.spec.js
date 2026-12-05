// MASTER_PROMPT §12 acceptance tests: family phone + parent screen + second family member, all live.
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

test.describe.configure({ mode: 'serial' });

let browser, fam, par, sib, code;
const errors = [];
async function phone(name) {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`[${name}] ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`[${name}] ${e.message}`));
  return page;
}
// A deployed copy (playwright.cloud.config.js) is slower than localhost: storage upload plus a 1 s poll.
const T = (ms) => (process.env.COGNII_CLOUD ? ms * 4 : ms);
const next = (p) => p.locator('[data-act=next]').click();
const memRow = (p, caption) => p.locator('.tl-item', { hasText: caption });

test.beforeAll(async ({ browser: b }) => { browser = b; fam = await phone('family'); par = await phone('parent'); });
test.afterAll(async () => { await browser.close().catch(() => {}); });

test('1. family completes onboarding and gets a 6-letter code and a QR code', async () => {
  await fam.goto('/');
  await fam.getByRole('link', { name: 'Get started' }).click();
  await expect(fam.locator('.bubble')).toContainText('Hi, I’m Kin');   // Kin greets on the first question (6 steps, not 10)
  await fam.locator('#obIn').fill('Maya'); await next(fam);
  await expect(fam.locator('.bubble')).toContainText('Nice to meet you, Maya');
  await fam.locator('[data-tile="Dad"]').click(); await next(fam);
  await fam.locator('[data-tile="Daughter"]').click(); await next(fam);
  await fam.locator('#obIn').fill('Roberto'); await next(fam);
  await expect(fam.locator('[data-act=skip]')).toBeVisible();          // the selfie is optional
  await fam.locator('[data-act=snap]').click();
  await expect(fam.locator('#selfie img')).toBeVisible(); await next(fam);
  await expect(fam.locator('[data-act=next]')).toBeDisabled();
  await fam.locator('#obConsent').check(); await next(fam);
  const codeEl = fam.locator('.big-code');
  await expect(codeEl).toHaveText(/^[A-Z0-9]{6}$/);
  code = (await codeEl.textContent()).trim();
  await expect(fam.locator('.qr img')).toBeVisible();
});

test('2. parent device sets up with the code, allows the camera, taps Start, sees the greeting', async () => {
  await par.goto(`/#setup/${code}`);
  await expect(par.locator('[data-ci="5"]')).toHaveValue(code[5]);
  await next(par);
  await par.locator('[data-tile^="Yes"]').click(); await next(par);
  await par.locator('[data-act=allow]').click();
  await expect(par.getByText('Camera ready')).toBeVisible(); await next(par);
  await next(par);                                         // tips → Done
  await expect(par.getByRole('heading', { name: /screen is ready/ })).toBeVisible();
  await par.getByRole('button', { name: 'Start' }).click();
  await expect(par.locator('.sn-say')).toHaveText(/Good (morning|afternoon|evening), Roberto/);
  await expect(par.locator('.sn-day')).toBeVisible();
  // family sees the parent's screen come on
  await fam.getByRole('link', { name: /later/ }).click();
  await expect(fam.locator('.ctx')).toContainText('screen is on');
});

test('3. family takes a photo with a caption and sends it; the orb lights up within 2 s', async () => {
  await fam.locator('.cam-tab').click();
  await expect(fam.locator('#cv')).toBeVisible();
  await fam.waitForFunction(() => document.querySelector('#cv')?.videoWidth > 0);
  await fam.locator('#shut').click();
  await expect(fam.locator('img.shot')).toBeVisible();
  await fam.locator('[data-p="Remember this?"]').click();
  await expect(fam.locator('#cap')).toHaveValue('Remember this?');
  await fam.locator('[data-c=send]').click();
  await expect(par.locator('.orb.new .core img')).toBeVisible({ timeout: T(2000) });
  await expect(par.locator('.sn-say')).toHaveText('Your daughter Maya sent you a photo');
  await expect(par.locator('.stage, .kb')).toHaveCount(0);  // memory never shows before the tap
  await expect(memRow(fam, 'Remember this?').locator('.pill')).toHaveText('Not seen yet');
});

test('4. parent taps Tap to see; family shows Watching now within 2 s', async () => {
  await par.getByRole('button', { name: 'Tap to see' }).click();
  await expect(par.locator('.rec')).toHaveText('Camera and sound on');
  // the parent sees their own live picture and a clock of how long the camera has been on
  await par.waitForFunction(() => document.querySelector('video.cam-me')?.videoWidth > 0);
  await expect(par.locator('.cam-time')).toHaveText(/^0:0[1-9]$/, { timeout: T(5000) });
  await expect(par.locator('.sn-caption, .sn-from')).toHaveCount(0);   // the media is the focus: no words under it
  // the memory stays hidden while the camera is starting, so the first look is captured
  const hiddenWhilePending = await par.evaluate(() => { const st = document.querySelector('.stage'); const m = st.querySelector('img,video'); m.style.transition = 'none'; st.classList.add('pending');
    const o = getComputedStyle(m).opacity; st.classList.remove('pending'); m.style.transition = ''; return o; });
  expect(hiddenWhilePending).toBe('0');
  await expect(memRow(fam, 'Remember this?').locator('.pill')).toHaveText('Watching now', { timeout: T(2000) });
});

test('5. parent finishes; family shows Reacted within 5 s and the reaction plays', async () => {
  await expect(par.locator('.key.static')).toBeVisible({ timeout: T(16_000) });   // shared: a tick and the sender's name
  await expect(par.locator('.key-word')).toHaveText('Maya');
  await expect(memRow(fam, 'Remember this?').locator('.pill')).toHaveText('Reacted', { timeout: T(5000) });
  await fam.locator('.toast button', { hasText: 'Watch' }).click();
  const v = fam.locator('.sheet .player video');
  await expect(v).toBeVisible();
  await expect(fam.locator('.sheet .inset img')).toBeVisible();   // BeReal-style memory inset
  await fam.waitForFunction(() => { const v = document.querySelector('.sheet .player video'); return v && v.readyState >= 2; });
  await fam.keyboard.press('Escape');
  await expect(fam.locator('.sheet')).toHaveCount(0);
  await expect(par.locator('.sn-say')).toHaveText(/Good (morning|afternoon|evening), Roberto/, { timeout: T(10_000) });
});

test('6. hold-to-record video works and the parent screen plays it with sound', async () => {
  await fam.locator('.cam-tab').click();
  await fam.waitForFunction(() => document.querySelector('#cv')?.videoWidth > 0);
  const box = await fam.locator('#shut').boundingBox();
  await fam.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await fam.mouse.down();
  await expect(fam.locator('#shut')).toHaveClass(/is-rec/);
  await fam.waitForTimeout(2500);
  await fam.mouse.up();
  await expect(fam.locator('video.shot')).toBeVisible();
  await fam.locator('#cap').fill('A little video');
  await fam.locator('[data-c=send]').click();
  await expect(par.locator('.sn-say')).toHaveText('Your daughter Maya sent you a video', { timeout: T(5000) });
  await par.getByRole('button', { name: 'Tap to see' }).click();
  await par.waitForFunction(() => { const v = document.querySelector('#mv'); return v && !v.paused && v.currentTime > 0.3; }, null, { timeout: T(8000) });
  expect(await par.locator('#mv').evaluate((v) => v.muted)).toBe(false);
  // "I'm done" is there after 3 s, and ends the watching and the recording early
  await expect(par.locator('[data-done]')).toBeVisible({ timeout: T(5000) });
  await par.locator('[data-done]').click();
  await expect(par.locator('.key.static')).toBeVisible({ timeout: T(5000) });
  await expect(memRow(fam, 'A little video').locator('.pill')).toHaveText('Reacted', { timeout: T(5000) });
});

test('7. a second member joins with the code and sees the same storyline live', async () => {
  sib = await phone('sibling');
  await sib.goto(`/#join/${code}`);
  await next(sib);
  await sib.locator('#obIn').fill('Leo'); await next(sib);
  await sib.locator('[data-tile="Son"]').click(); await next(sib);
  await sib.locator('[data-act=skip]').click();
  await expect(sib.getByRole('heading', { name: 'You’re in!' })).toBeVisible();
  await sib.locator('[data-open-cam]').click();
  await sib.locator('[data-c=close]').click();
  await expect(memRow(sib, 'Remember this?')).toBeVisible();
  await expect(memRow(sib, 'A little video')).toBeVisible();
  // a new memory from Leo shows up live on Maya's phone, and the parent sees "Your son Leo"
  await sib.locator('.cam-tab').click();
  await sib.waitForFunction(() => document.querySelector('#cv')?.videoWidth > 0);
  await sib.locator('#shut').click();
  await sib.locator('#cap').fill('Hi from Leo');
  await sib.locator('[data-c=send]').click();
  await expect(memRow(fam, 'Hi from Leo')).toBeVisible({ timeout: T(3000) });
  await expect(par.locator('.sn-say')).toHaveText('Your son Leo sent you a photo', { timeout: T(3000) });
});

test('8. delete clip removes the file and the memory becomes Seen · camera off', async () => {
  const row = memRow(fam, 'Remember this?');
  const clipUrl = await row.locator('.tl-react video').getAttribute('src');
  await row.locator('[data-react]').click();
  await fam.locator('.sheet [data-del]').click();
  await expect(fam.locator('.sheet [data-keep]')).toBeFocused();
  await fam.locator('.sheet [data-yes]').click();
  await expect(row.locator('.pill')).toHaveText('Seen · camera off');
  await expect(row.locator('.tl-react')).toHaveCount(0);
  const res = await fam.request.get(clipUrl.split('#')[0]);
  expect(res.status()).toBe(404);
});

test('9. pause recording: parent watches, no clip, status Seen · camera off', async () => {
  await fam.locator('[data-tab=people]').click();
  await fam.locator('[data-pause]').click();
  await expect(fam.locator('[data-pause]')).toContainText('Resume recording');
  await expect(par.locator('.sn-say')).toHaveText('Your son Leo sent you a photo');
  await par.getByRole('button', { name: 'Tap to see' }).click();
  await expect(par.locator('.stage img')).toBeVisible();
  await expect(par.locator('.rec')).toHaveCount(0);
  await expect(par.locator('.cam-bar.off')).toHaveText('Camera off');   // the screen says the camera is off
  await expect(par.locator('video.cam-me')).toHaveCount(0);
  await expect(par.locator('.sn-say')).toHaveText(/Good (morning|afternoon|evening), Roberto/, { timeout: T(16_000) });   // camera off: straight home
  await expect(par.locator('.sn-still img')).toBeVisible();   // nothing new: a still family photo instead of the empty orb
  await fam.locator('[data-tab=story]').click();
  await expect(memRow(fam, 'Hi from Leo').locator('.pill')).toHaveText('Seen · camera off', { timeout: T(5000) });
  await expect(memRow(fam, 'Hi from Leo').locator('.tl-react')).toHaveCount(0);
  await fam.locator('[data-tab=people]').click();
  await fam.locator('[data-pause]').click();   // resume for later runs
  await expect(fam.locator('[data-pause]')).toContainText('Pause recording');
});

test('10. what Dad loves is asked later, in context, with Skip and “Something else”', async () => {
  await fam.locator('[data-tab=story]').click();
  await fam.locator('[data-loves]').click();
  await expect(fam.locator('.sheet [data-skip]')).toBeVisible();
  await fam.locator('.sheet [data-chip="Garden"]').click();
  await fam.locator('.sheet [data-other]').click();
  await fam.locator('#loveOther').fill('Fishing');
  await fam.locator('.sheet [data-save]').click();
  await expect(fam.locator('.sheet')).toHaveCount(0);
  await expect(fam.locator('[data-loves]')).toHaveCount(0);
  const f = await (await fam.request.get(`/api/families/${code}`)).json();
  expect(f.parent.loves).toEqual(['Garden', 'Fishing']);
});

test('11. a photo from the phone’s own camera app (or the library) is sent like any other', async () => {
  await fam.locator('.cam-tab').click();
  await expect(fam.locator('#nat')).toHaveAttribute('capture', 'environment');
  await fam.locator('#nat').setInputFiles(path.join(__dirname, '..', 'public', 'icon-512.png'));
  await expect(fam.locator('img.shot')).toBeVisible();
  await fam.locator('#cap').fill('From the phone camera');
  await fam.locator('[data-c=send]').click();
  await expect(memRow(fam, 'From the phone camera')).toBeVisible({ timeout: T(5000) });
  await expect(par.locator('.sn-say')).toHaveText('Your daughter Maya sent you a photo', { timeout: T(3000) });
});

test('12. the storyline is a path, and every 10 moments unlock an album', async () => {
  await expect(fam.locator('.path .node')).toHaveCount(4);
  await expect(fam.locator('.alb-row.locked')).toContainText('4 of 10 moments');
  for (let i = 5; i <= 10; i++) {
    await fam.locator('.cam-tab').click();
    await fam.locator('#nat').setInputFiles(path.join(__dirname, '..', 'public', 'icon-512.png'));
    await fam.locator('#cap').fill('Moment ' + i);
    await fam.locator('[data-c=send]').click();
    if (i === 10) await expect(fam.locator('.sent-burst', { hasText: 'Album 1 unlocked' })).toBeVisible();
    await expect(memRow(fam, 'Moment ' + i)).toBeVisible({ timeout: T(5000) });
  }
  await expect(fam.locator('.alb-row.locked')).toContainText('Album 2');
  await fam.locator('[data-album="1"]').click();
  await expect(fam.locator('.sheet .alb-tile')).toHaveCount(10);
  await fam.locator('.sheet .alb-tile').first().click();      // a moment opens from the album
  await expect(fam.locator('.sheet .mem-big')).toBeVisible();
  await fam.keyboard.press('Escape');
  await expect(fam.locator('.sheet')).toHaveCount(0);
  await fam.locator('.path .node').first().click();           // and from its node on the path
  await expect(fam.locator('.sheet .mem-big')).toBeVisible();
  await fam.keyboard.press('Escape');
  await fam.locator('.kin').first().click().catch(() => {});
});

test('13. no console errors and no horizontal scroll at 390px', async () => {
  for (const p of [fam, par, sib]) {
    const over = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(over).toBeLessThanOrEqual(0);
  }
  expect(errors).toEqual([]);
});
