// Mock provider: no network, no cost. Returns a tiny placeholder MP4 after a short delay.
// Used by tests and for building the review flow before a paid provider is plugged in.
// A caption containing "mock-fail" makes it fail, so tests can check the photo fallback.
const fs = require('fs');
const path = require('path');

// MEMORY_VIDEO_MOCK_CLIP=/path/to/real.mp4 returns a real clip instead (e.g. one exported from the Weave tool) for demos.
const CLIP = process.env.MEMORY_VIDEO_MOCK_CLIP || path.join(__dirname, 'mock.mp4');
const DELAY = Math.max(0, parseInt(process.env.MEMORY_VIDEO_MOCK_DELAY_MS || '1500', 10) || 0);

exports.generate = async ({ imagePath, caption }) => {
  await new Promise((r) => setTimeout(r, DELAY));
  if (/mock-fail/i.test(caption)) throw new Error('Mock failure (caption asked for it)');
  if (!fs.existsSync(imagePath)) throw new Error('Photo file missing');
  return { buffer: fs.readFileSync(CLIP), mime: 'video/mp4' };
};
