// Million e2e tests: `npm test` here (CI: .github/workflows/e2e.yml). See README.md.
const { defineConfig } = require('@playwright/test');
module.exports = defineConfig({
  testDir: './specs',
  timeout: 120000,
  expect: { timeout: 10000 },
  fullyParallel: true,
  workers: process.env.CI ? 4 : 3,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never', outputFolder: 'report' }]] : 'list',
  outputDir: 'results',
  use: { trace: 'off', screenshot: 'only-on-failure' },
});
