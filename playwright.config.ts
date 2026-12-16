import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 45000,
  use: { baseURL: "http://127.0.0.1:5173", browserName: "chromium",
    launchOptions: { args: ["--enable-unsafe-swiftshader"] } },
  webServer: [
    { command: "pnpm --filter @nexshift/game-server start", port: 2567, reuseExistingServer: false },
    { command: "pnpm --filter @nexshift/web dev", url: "http://127.0.0.1:5173", reuseExistingServer: false },
  ],
});
