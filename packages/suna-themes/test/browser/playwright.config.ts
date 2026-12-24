import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, devices } from "@playwright/test";

const browserDirectory = fileURLToPath(new URL(".", import.meta.url));
const packageDirectory = resolve(browserDirectory, "../..");
const fixtureDirectory = resolve(browserDirectory, "next-fixture");

export default defineConfig({
  testDir: browserDirectory,
  testMatch: "*.spec.ts",
  fullyParallel: false,
  workers: 1,
  timeout: 45_000,
  expect: { timeout: 10_000 },
  reporter: [["list"]],
  use: {
    baseURL: "http://127.0.0.1:4173",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
  webServer: {
    command: `${resolve(packageDirectory, "node_modules/.bin/next")} dev --webpack --hostname 127.0.0.1 --port 4173`,
    cwd: fixtureDirectory,
    url: "http://127.0.0.1:4173/static",
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
