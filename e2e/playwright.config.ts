import { defineConfig, devices } from "@playwright/test";
import { API_PORT, API_URL, MONGO_URI, SUPABASE_URL, WEB_PORT, WEB_URL } from "./env";
import { getPublicJwks } from "./support/auth";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",

  use: {
    baseURL: WEB_URL,
    trace: "on",
  },

  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],

  webServer: [
    {
      command: "npx tsx src/server.ts",
      cwd: "../backend",
      url: `${API_URL}/health`,
      reuseExistingServer: false,
      env: {
        PORT: String(API_PORT),
        MONGO_URI,
        CLIENT_ORIGIN: WEB_URL,
        SUPABASE_URL,
        AUTH_PUBLIC_JWKS: JSON.stringify(getPublicJwks()),
        RATE_LIMIT_DISABLED: "true",
      },
    },
    {
      command: `npx vite build --mode e2e && npx vite preview --mode e2e --port ${WEB_PORT} --strictPort`,
      cwd: "../frontend",
      url: WEB_URL,
      reuseExistingServer: false,
      env: {
        VITE_API_URL: API_URL,
        VITE_SUPABASE_URL: SUPABASE_URL,
        VITE_SUPABASE_PUBLISHABLE_KEY: "e2e-publishable-key",
      },
    },
  ],
});
