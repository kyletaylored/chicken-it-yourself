import { defineConfig, devices } from '@playwright/test';

const url = 'http://localhost:4329/chicken-it-yourself/';

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env['CI']),
  reporter: 'list',
  use: { baseURL: url },
  webServer: {
    command: 'npx astro preview --port 4329 --ignore-lock',
    url,
    reuseExistingServer: false,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
  ],
});
