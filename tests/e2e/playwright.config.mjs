import { defineConfig, devices } from "@playwright/test";

const crossBrowser = /@cross/;

export default defineConfig({
  testDir: ".",
  testMatch: "*.spec.mjs",
  timeout: 60_000,
  workers: 2,
  retries: 0,
  reporter: [["list"], ["html", { open: "never", outputFolder: "report" }]],
  use: { baseURL: "https://localhost:3443", ignoreHTTPSErrors: true, locale: "id-ID", timezoneId: "Asia/Jakarta" },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", grep: crossBrowser, use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", grep: crossBrowser, use: { ...devices["Desktop Safari"] } },
    { name: "iphone", grep: crossBrowser, use: { ...devices["iPhone 13"] } },
    { name: "android", grep: crossBrowser, use: { ...devices["Pixel 7"] } },
    { name: "ipad-portrait", grep: crossBrowser, use: { ...devices["iPad Mini"] } },
    { name: "ipad-landscape", grep: crossBrowser, use: { ...devices["iPad Mini landscape"] } },
  ],
});
