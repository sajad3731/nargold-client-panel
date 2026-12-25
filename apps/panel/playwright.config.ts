import path from "node:path";
import { defineConfig, devices, type Project } from "@playwright/test";

import { hasE2eCredentials, PANEL_ORIGIN } from "./e2e/utils/constants";
import { loadPanelE2eEnv } from "./e2e/utils/load-env";

loadPanelE2eEnv(__dirname);

/** Dedicated port so E2E never reuses a `pnpm dev` you have open on :3001. */
const PORT = Number(process.env.PLAYWRIGHT_PORT ?? 3101);
const BASE_URL = PANEL_ORIGIN;

/** When the Playwright browser download is blocked, drive installed Google Chrome instead. */
const useSystemChrome = process.env.PLAYWRIGHT_USE_SYSTEM_CHROME === "1";

/** Opt-in authenticated suite (phone/password in `.env.e2e`, or E2E_AUTH=1). */
const runAuthenticated = process.env.E2E_AUTH === "1" || hasE2eCredentials();

const authStorage = path.join(__dirname, "e2e", ".auth", "user.json");

const chromeUse = {
  ...devices["Desktop Chrome"],
  ...(useSystemChrome ? { channel: "chrome" as const } : {}),
};

const authenticatedProjects: Project[] = [
  {
    name: "auth-setup",
    testMatch: /auth\.setup\.ts/,
    use: chromeUse,
    timeout: 90_000,
  },
  {
    name: "chromium-authenticated",
    testMatch: /authenticated\/.*\.spec\.ts/,
    dependencies: ["auth-setup"],
    use: { ...chromeUse, storageState: authStorage },
    timeout: 60_000,
  },
];

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: process.env.CI !== undefined,
  retries: process.env.CI === undefined ? 0 : 2,
  reporter: [["list"], ["html", { open: "never" }]],
  timeout: 45_000,
  expect: { timeout: 15_000 },
  use: {
    baseURL: BASE_URL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    locale: "fa-IR",
  },
  webServer: {
    // `next dev`, not the standalone server: locally the standalone build answers
    // every page with a 307 to itself (proxy rewrite to /fa/... is re-proxied).
    command: `node scripts/build-sw.mjs && pnpm exec next dev -p ${PORT}`,
    cwd: __dirname,
    url: BASE_URL,
    reuseExistingServer: process.env.CI === undefined,
    timeout: 180_000,
  },
  projects: [
    {
      name: "chromium",
      use: chromeUse,
      testMatch: /smoke\/.*\.spec\.ts/,
    },
    ...(runAuthenticated ? authenticatedProjects : []),
  ],
});
