import { defineConfig, devices } from '@playwright/test';
import { existsSync } from 'node:fs';

// Device descriptors emulate viewport/input. They do not certify physical devices.
const port = Number(process.env.TEST_PORT || 3001);
const executablePath = process.env.CHROMIUM_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
// CI can target the stable browser visitors use rather than an experimental build.
const chromiumUse = process.env.CHROMIUM_CHANNEL
  ? { channel: process.env.CHROMIUM_CHANNEL }
  : { launchOptions: { executablePath } };
export default defineConfig({
  testDir: './tests/browser',
  fullyParallel: true,
  timeout: 45_000,
  expect: { timeout: 7_000 },
  workers: 2,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: `http://127.0.0.1:${port}`, trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  webServer: { command: 'node scripts/test-server.mjs', env: { PORT: String(port) }, url: `http://127.0.0.1:${port}/frequency.html`, reuseExistingServer: false },
  projects: [
    { name: 'desktop-chromium', use: { ...devices['Desktop Chrome'], ...chromiumUse } },
    { name: 'android-chromium', use: { ...devices['Pixel 7'], ...chromiumUse } },
    { name: 'iphone-webkit', use: { ...devices['iPhone 13'], defaultBrowserType: 'webkit', launchOptions: { executablePath: process.env.WEBKIT_PATH || undefined } } }
  ]
});
