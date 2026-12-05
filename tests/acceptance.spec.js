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
const next = (p) => p.locator('[data-act=next]').click();
const memRow = (p, caption) => p.locator('.tl-item', { hasText: caption });

test.beforeAll(async ({ browser: b }) => { browser = b; fam = await phone('family'); par = await phone('parent'); });
test.afterAll(async () => { await browser.close().catch(() => {}); });

test('1. family completes onboarding and gets a 6-letter code and a QR code', async () => {
  await fam.goto('/');
  await fam.getByRole('link', { name: 'Get started' }).click();
  await next(fam);                                         // Hi, I'm Kin
  await fam.locator('#obIn').fill('Maya'); await next(fam);
  await fam.locator('[data-tile="Dad"]').click(); await next(fam);
  await fam.locator('[data-tile="Daughter"]').click(); await next(fam);
  await fam.locator('#obIn').fill('Roberto'); await next(fam);
  await fam.locator('[data-tile="Forgets some things"]').click();
  await expect(fam.locator('.bubble')).toContainText('Big text');   // Kin reacts to the answer
  await next(fam);
  await fam.locator('[data-chip="Music"]').click(); await fam.locator('[data-chip="Garden"]').click(); await next(fam);
  await fam.locator('[data-act=snap]').click();
  await expect(fam.locator('#selfie img')).toBeVisible(); await next(fam);
  await fam.locator('[data-tile="Every day"]').click(); await next(fam);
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
  await expect(par.locator('.orb.new .core img')).toBeVisible({ timeout: 2000 });
  await expect(par.locator('.sn-say')).toHaveText('Your daughter Maya sent you a photo');
  await expect(par.locator('.stage, .kb')).toHaveCount(0);  // memory never shows before the tap
  await expect(memRow(fam, 'Remember this?').locator('.pill')).toHaveText('Not seen yet');
});

test('4. parent taps See it; family shows Watching now within 2 s', async () => {
  await par.getByRole('button', { name: 'See it' }).click();
  await expect(par.locator('.rec')).toHaveText('Recording');
  // the memory stays hidden while the camera is starting, so the first look is captured
  const hiddenWhilePending = await par.evaluate(() => { const st = document.querySelector('.stage'); st.classList.add('pending');
    const o = getComputedStyle(st.querySelector('img,video')).opacity; st.classList.remove('pending'); return o; });
  expect(hiddenWhilePending).toBe('0');
  await expect(memRow(fam, 'Remember this?').locator('.pill')).toHaveText('Watching now', { timeout: 2000 });
});

test('5. parent finishes; family shows Reacted within 5 s and the reaction plays', async () => {
  await expect(par.locator('.sn-say')).toContainText('Maya will see how you felt', { timeout: 16_000 });
  await expect(memRow(fam, 'Remember this?').locator('.pill')).toHaveText('Reacted', { timeout: 5000 });
  await fam.locator('.toast button', { hasText: 'Watch' }).click();
  const v = fam.locator('.sheet .player video');
  await expect(v).toBeVisible();
  await expect(fam.locator('.sheet .inset img')).toBeVisible();   // BeReal-style memory inset
  await fam.waitForFunction(() => { const v = document.querySelector('.sheet .player video'); return v && v.readyState >= 2; });
  await fam.keyboard.press('Escape');
  await expect(fam.locator('.sheet')).toHaveCount(0);
  await expect(par.locator('.sn-say')).toHaveText(/Good (morning|afternoon|evening), Roberto/, { timeout: 10_000 });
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
  await expect(par.locator('.sn-say')).toHaveText('Your daughter Maya sent you a video', { timeout: 5000 });
  await par.getByRole('button', { name: 'See it' }).click();
  await par.waitForFunction(() => { const v = document.querySelector('#mv'); return v && !v.paused && v.currentTime > 0.3; }, null, { timeout: 8000 });
  expect(await par.locator('#mv').evaluate((v) => v.muted)).toBe(false);
  await expect(par.locator('.sn-say')).toContainText('will see how you felt', { timeout: 20_000 });
  await expect(memRow(fam, 'A little video').locator('.pill')).toHaveText('Reacted', { timeout: 5000 });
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
  await expect(memRow(fam, 'Hi from Leo')).toBeVisible({ timeout: 3000 });
  await expect(par.locator('.sn-say')).toHaveText('Your son Leo sent you a photo', { timeout: 3000 });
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
  await par.getByRole('button', { name: 'See it' }).click();
  await expect(par.locator('.stage img')).toBeVisible();
  await expect(par.locator('.rec')).toHaveCount(0);
  await expect(par.locator('.sn-say')).toContainText('That was from Leo', { timeout: 16_000 });
  await fam.locator('[data-tab=story]').click();
  await expect(memRow(fam, 'Hi from Leo').locator('.pill')).toHaveText('Seen · camera off', { timeout: 5000 });
  await expect(memRow(fam, 'Hi from Leo').locator('.tl-react')).toHaveCount(0);
  await fam.locator('[data-tab=people]').click();
  await fam.locator('[data-pause]').click();   // resume for later runs
  await expect(fam.locator('[data-pause]')).toContainText('Pause recording');
});

test('10. no console errors and no horizontal scroll at 390px', async () => {
  for (const p of [fam, par, sib]) {
    const over = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(over).toBeLessThanOrEqual(0);
  }
  expect(errors).toEqual([]);
});
