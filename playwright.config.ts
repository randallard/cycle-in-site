import { defineConfig, devices } from "@playwright/test";

// Against the fixture site (`pnpm e2e` builds it first), Chromium only, in light and dark
// (ADR-0006). A spare port, so a local run never touches another server.
const PORT = Number(process.env["E2E_PORT"] ?? 4319);
const CI = Boolean(process.env["CI"]);

export default defineConfig({
  testDir: "e2e",
  testMatch: "**/*.e2e.ts",
  fullyParallel: true,
  forbidOnly: CI,
  // No retries: a flaky test is a bug in the test, and a retry would hide it.
  retries: 0,
  reporter: CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    ...devices["Desktop Chrome"],
    baseURL: `http://127.0.0.1:${String(PORT)}/site/`,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "light", use: { colorScheme: "light" } },
    { name: "dark", use: { colorScheme: "dark" } },
  ],
  webServer: {
    command: `OUT_DIR=dist-fixture BASE=/site/ PORT=${String(PORT)} node scripts/serve.ts`,
    url: `http://127.0.0.1:${String(PORT)}/site/`,
    reuseExistingServer: !CI,
  },
});
