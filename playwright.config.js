// Acceptance tests (MASTER_PROMPT §12): two phone-sized browsers with a fake camera and mic.
// Run: npm test   (starts its own server on port 3100 with a throwaway data folder)
const { defineConfig } = require('@playwright/test');
const path = require('path');

module.exports = defineConfig({
  testDir: './tests',
  timeout: 180_000,
  expect: { timeout: 10_000 },
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:3100',
    actionTimeout: 15_000,
    viewport: { width: 390, height: 844 },
    permissions: ['camera', 'microphone'],
    launchOptions: {
      args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'],
    },
  },
  webServer: [{
    command: 'node server.js',
    url: 'http://localhost:3100',
    reuseExistingServer: false,
    env: { PORT: '3100', DATA_DIR: path.join(require('os').tmpdir(), `cognii-test-${Date.now()}`) },
  }, {
    // Same app with the optional memory video on, using the free mock provider (tests/memory-video.spec.js).
    command: 'node server.js',
    url: 'http://localhost:3101',
    reuseExistingServer: false,
    env: { PORT: '3101', DATA_DIR: path.join(require('os').tmpdir(), `cognii-test-video-${Date.now()}`),
      MEMORY_VIDEO: 'on', MEMORY_VIDEO_PROVIDER: 'mock', MEMORY_VIDEO_MOCK_DELAY_MS: '500' },
  }],
});
