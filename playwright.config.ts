import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 120_000,
  fullyParallel: false,
  workers: 1,
  expect: { timeout: 20_000 },
  use: {
    baseURL: "http://localhost:3199",
    ...devices["Desktop Chrome"],
  },
  webServer: {
    command: "npx next dev -p 3199",
    url: "http://localhost:3199",
    reuseExistingServer: false,
    timeout: 120_000,
    env: { PEEDEEIF_MODE: "demo" },
  },
});
