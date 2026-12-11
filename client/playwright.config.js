import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  //globalSetup: "./e2e/global-setup.js",
  timeout: 30000,
  use: {
    launchOptions: { args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] },
    baseURL: "http://localhost:5173",
    headless: true,
    viewport: { width: 1440, height: 900 },
    ignoreHTTPSErrors: true,
    storageState: "e2e/auth.json",
  },
  projects: [
    { name: "chromium", use: {
    launchOptions: { args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] }, ...devices["Desktop Chrome"] } },
  ],
  workers: 1,
});

