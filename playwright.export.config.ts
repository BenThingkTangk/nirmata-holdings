import { defineConfig, devices } from "@playwright/test";

/**
 * Focused QA for the static export served from a nested path prefix, the shape
 * deploy_website uses. Only tests/export.spec.ts runs here; tests/impact.spec.ts
 * and tests/qa.spec.ts continue to run against the Next server via
 * playwright.preview.config.ts.
 */
const PREFIX = "/computer/a/nirmata-impact-preview";

export default defineConfig({
  testDir: "./tests",
  testMatch: /export\.spec\.ts/,
  fullyParallel: false,
  retries: 0,
  reporter: [["list"]],
  timeout: 60_000,
  use: {
    baseURL: `http://127.0.0.1:3200${PREFIX}/`,
    trace: "off",
    screenshot: "off",
  },
  projects: [
    { name: "export-1440", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    {
      name: "export-390",
      use: { ...devices["Desktop Chrome"], viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    },
  ],
  webServer: {
    command: "node scripts/serve-nested.mjs",
    url: `http://127.0.0.1:3200${PREFIX}/`,
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
