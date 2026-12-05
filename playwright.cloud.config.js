// Runs the same acceptance tests against a deployed copy (default: the Vercel site) instead of a local server.
// Run: npx playwright test -c playwright.cloud.config.js      (BASE_URL=https://... to point elsewhere)
const { defineConfig } = require('@playwright/test');
process.env.COGNII_CLOUD = '1';
const base = require('./playwright.config.js');
module.exports = defineConfig({ ...base, webServer: undefined,
  use: { ...base.use, baseURL: process.env.BASE_URL || 'https://cognii-alpha.vercel.app' } });
