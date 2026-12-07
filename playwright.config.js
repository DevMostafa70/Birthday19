import { defineConfig, devices } from '@playwright/test';
import { existsSync } from 'node:fs';

const channel = process.env.AROTI_BROWSER_CHANNEL;
const localChrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const localEdge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const fallback = existsSync(localChrome) ? 'chrome' : existsSync(localEdge) ? 'msedge' : undefined;
const projects = [{ name: channel || fallback || 'chromium', use: { ...devices['Desktop Chrome'], channel: channel || fallback } }];

if (process.env.AROTI_CROSS_BROWSER === '1') {
  projects.push({ name: 'firefox', use: devices['Desktop Firefox'] }, { name: 'webkit', use: devices['Desktop Safari'] });
}

export default defineConfig({
  testDir: './tests',
  timeout: 120000,
  expect: { timeout: 6500 },
  workers: 1,
  reporter: 'list',
  use: { baseURL: 'http://127.0.0.1:4173', reducedMotion: 'reduce', trace: 'retain-on-failure' },
  projects,
  webServer: {
    command: `node node_modules/vite/bin/vite.js ${process.env.AROTI_TEST_PREVIEW === '1' ? 'preview' : 'dev'} --configLoader native --host 127.0.0.1 --port 4173 --strictPort`,
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: true,
    timeout: 30000,
  },
});
