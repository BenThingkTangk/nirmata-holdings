import base from "./playwright.config";
import { defineConfig } from "@playwright/test";

/**
 * Preview-only runner: the isolated preview server listens on 3100 so it never
 * collides with the long-running server on port 3000.
 */
export default defineConfig({
  ...base,
  // The export suite has its own config (playwright.export.config.ts) because it
  // must be served from a nested path, not by `next start`.
  testMatch: /(qa|impact|release-v2|release-v3|hero-fit)\.spec\.ts/,
  use: { ...base.use, baseURL: "http://127.0.0.1:3100" },
  webServer: {
    command: "npx next start -p 3100",
    url: "http://127.0.0.1:3100",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
