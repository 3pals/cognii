// Optional memory video (memory-video/). No paid calls: the flag-on server uses the mock provider.
// Port 3100 = flag off (the normal app), port 3101 = MEMORY_VIDEO=on with the mock provider.
const { test, expect, chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const OFF = 'http://localhost:3100', ON = 'http://localhost:3101';
const PHOTO = fs.readFileSync(path.join(__dirname, 'fixtures', 'photo.jpg'));
// Own browser: the acceptance suite closes the shared one in its afterAll.
let browser;
test.beforeAll(async () => { browser = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] }); });
test.afterAll(async () => { await browser?.close(); });
const VIEW = { viewport: { width: 390, height: 844 }, permissions: ['camera', 'microphone'] };

async function family(request, base) {
  const r = await request.post(`${base}/api/families`, { data: { consent: true, memberName: 'Maya', parentName: 'Roberto', callName: 'Dad' } });
  expect(r.ok()).toBeTruthy(); return r.json();
}
async function sendPhoto(request, base, fam, caption) {
  const r = await request.post(`${base}/api/families/${fam.code}/memories?memberId=${fam.memberId}&caption=${encodeURIComponent(caption)}`,
    { headers: { 'Content-Type': 'image/jpeg' }, data: PHOTO });
  expect(r.ok()).toBeTruthy(); return r.json();
}
async function videoOf(request, base, code, id) {
  const f = await (await request.get(`${base}/api/families/${code}`)).json();
  return f.memories.find((m) => m.id === id).video;
}
async function waitStatus(request, base, code, id, status) {
  await expect.poll(async () => (await videoOf(request, base, code, id))?.status, { timeout: 10_000 }).toBe(status);
}
// The parent's screen, opened straight on a family code, with Start tapped.
async function parentScreen(base, code) {
  const ctx = await browser.newContext({ ...VIEW, baseURL: base });
  await ctx.addInitScript((c) => localStorage.setItem('cognii', JSON.stringify({ code: c, role: 'parent' })), code);
  const p = await ctx.newPage(); await p.goto('/#parent');
  await p.getByRole('button', { name: 'Start' }).click();
  return { p, ctx };
}

test('flag off: memories are exactly as before and the video routes do not exist', async ({ request }) => {
  const fam = await family(request, OFF);
  const m = await sendPhoto(request, OFF, fam, 'Lake day');
  expect(Object.keys(m).sort()).toEqual(['caption', 'from', 'hidden', 'id', 'kind', 'mime', 'sentAt', 'status', 'url']);
  await new Promise((r) => setTimeout(r, 1500));
  const f = await (await request.get(`${OFF}/api/families/${fam.code}`)).json();
  expect(f.memories[0]).not.toHaveProperty('video');
  expect((await request.post(`${OFF}/api/families/${fam.code}/memories/${m.id}/video/approve`, { data: {} })).status()).toBe(404);
});

test('generation fails: the photo is still shown and no video appears', async ({ request }) => {
  const fam = await family(request, ON);
  const m = await sendPhoto(request, ON, fam, 'mock-fail please');
  expect(m.video.status).toBe('pending');                // upload is never blocked
  await waitStatus(request, ON, fam.code, m.id, 'failed');
  const { p, ctx } = await parentScreen(ON, fam.code);
  await p.getByRole('button', { name: 'See it' }).click();
  await expect(p.locator('#mi')).toBeVisible();
  await expect(p.locator('#mf')).toHaveCount(0);
  await ctx.close();
});

test('video ready but not approved: the parent sees only the photo', async ({ request }) => {
  const fam = await family(request, ON);
  const m = await sendPhoto(request, ON, fam, 'Lake day');
  await waitStatus(request, ON, fam.code, m.id, 'ready');
  const { p, ctx } = await parentScreen(ON, fam.code);
  await p.getByRole('button', { name: 'See it' }).click();
  await expect(p.locator('#mi')).toBeVisible();
  await expect(p.locator('#mf')).toHaveCount(0);
  await ctx.close();
});

test('success: family approves in the review sheet, the parent sees the video once, then the photo', async ({ request }) => {
  const fam = await family(request, ON);
  const m = await sendPhoto(request, ON, fam, 'Lake day');
  await waitStatus(request, ON, fam.code, m.id, 'ready');
  const v = await videoOf(request, ON, fam.code, m.id);
  expect(v.approved).toBe(false);
  expect((await request.get(`${ON}${v.url}`)).headers()['content-type']).toContain('video/mp4');

  const fctx = await browser.newContext({ ...VIEW, baseURL: ON });
  await fctx.addInitScript((s) => localStorage.setItem('cognii', JSON.stringify(s)), { code: fam.code, memberId: fam.memberId, role: 'family' });
  const fp = await fctx.newPage(); await fp.goto('/#family');
  await fp.getByRole('button', { name: 'Check the video' }).click();
  await expect(fp.getByRole('dialog')).toContainText('Check the video before Dad sees it');
  await fp.getByRole('button', { name: 'Show Dad' }).click();
  await expect(fp.locator('.tl-item').getByText('Video approved')).toBeVisible();
  expect((await videoOf(request, ON, fam.code, m.id)).approved).toBe(true);

  const { p, ctx } = await parentScreen(ON, fam.code);
  await p.getByRole('button', { name: 'See it' }).click();
  await expect(p.locator('#mf')).toHaveCount(1);
  await expect(p.locator('#mi')).toBeAttached();          // the photo stays underneath
  await expect(p.locator('.rec')).toHaveText('Recording');
  await expect(p.locator('#mf')).toHaveCount(0, { timeout: 8_000 }); // played once, then back to the photo
  await ctx.close(); await fctx.close();
});

test('keep the photo: discarding deletes the video file', async ({ request }) => {
  const fam = await family(request, ON);
  const m = await sendPhoto(request, ON, fam, 'Garden');
  await waitStatus(request, ON, fam.code, m.id, 'ready');
  const url = (await videoOf(request, ON, fam.code, m.id)).url;
  expect((await request.post(`${ON}/api/families/${fam.code}/memories/${m.id}/video/discard`, { data: {} })).ok()).toBeTruthy();
  expect((await videoOf(request, ON, fam.code, m.id)).status).toBe('discarded');
  expect((await request.get(`${ON}${url}`)).status()).toBe(404);
});
