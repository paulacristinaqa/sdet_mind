import { defineConfig, devices } from "@playwright/test";

const url = "http://localhost:3100";

/** Roda sobre a build de produção: execute `npm run build` antes. */
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  workers: 4,
  forbidOnly: Boolean(process.env.CI),
  reporter: "list",
  use: { baseURL: url, trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: { command: "npm run start -- --port 3100", url, reuseExistingServer: false },
});
