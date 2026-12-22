import { defineConfig, devices } from "@playwright/test";

// End-to-end tests: start a fresh in-memory MongoDB and a production build of the app,
// then click through the real pages in Chromium.
const APP_PORT = 3200;
const DB_PORT = 27018;
const CI = Boolean(process.env.CI);

export default defineConfig({
  testDir: "tests/e2e",
  // The demo accounts are shared, so run tests one after another.
  workers: 1,
  fullyParallel: false,
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  reporter: CI ? [["github"], ["html", { open: "never" }]] : "list",
  timeout: 60_000,
  use: {
    baseURL: `http://localhost:${APP_PORT}`,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      command: "npx tsx scripts/test-db.ts",
      port: DB_PORT,
      env: { TEST_DB_PORT: String(DB_PORT) },
      timeout: 120_000,
      reuseExistingServer: false,
    },
    {
      command: `npm run build && npm run start -- --port ${APP_PORT}`,
      url: `http://localhost:${APP_PORT}`,
      env: {
        MONGODB_URI: `mongodb://127.0.0.1:${DB_PORT}/campus_connect_e2e`,
        SESSION_SECRET: "e2e-only-secret-not-used-anywhere-else-0123456789",
        ENABLE_GUEST_LOGIN: "true",
      },
      timeout: 300_000,
      reuseExistingServer: false,
    },
  ],
});
