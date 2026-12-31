import { defineConfig, devices } from "@playwright/test";

const isCI = Boolean(process.env.CI);
const baseURL = "http://localhost:4173";

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  // A flaky test is a bug, so a failure is never hidden by a retry.
  retries: 0,
  reporter: isCI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL, screenshot: "on", trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: devices["Desktop Chrome"] },
    { name: "phone", use: { ...devices["Pixel 7"], viewport: { width: 375, height: 667 } } },
  ],
  // The production build in the Workers runtime, not the dev server.
  webServer: {
    command: "npm run build && npm run preview -- --port 4173 --strictPort",
    url: `${baseURL}/health`,
    reuseExistingServer: !isCI,
    stdout: "pipe",
  },
});
