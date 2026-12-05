import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  outputDir: 'test-results/artifacts',
  fullyParallel: true,
  forbidOnly: true,
  retries: 0, // a flaky test is a bug to fix, not to retry away
  workers: process.env['CI'] ? 4 : 6,
  timeout: 60_000,
  reporter: [['line'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],
  use: { baseURL: 'http://localhost:4310', trace: 'retain-on-failure' },
  // Both builds are served with deploy/_headers, so the real Content Security Policy applies.
  webServer: [
    {
      command: 'node scripts/serve.mjs --dir dist --port 4310',
      url: 'http://localhost:4310/',
      reuseExistingServer: false,
    },
    {
      command: 'node scripts/serve.mjs --dir dist-m4u --port 4311 --base /m4u/',
      url: 'http://localhost:4311/m4u/',
      reuseExistingServer: false,
    },
  ],
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});
