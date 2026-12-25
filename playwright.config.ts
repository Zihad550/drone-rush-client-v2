import { defineConfig, devices } from "@playwright/test";

const APP_PORT = 4313;
const MOCK_API_PORT = 4314;
const JWT_SECRET = "e2e-test-jwt-secret";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${APP_PORT}`,
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: [
    {
      command: "node e2e/mock-api-server.mjs",
      url: `http://127.0.0.1:${MOCK_API_PORT}/api/v1/health`,
      reuseExistingServer: false,
      timeout: 30_000,
      env: {
        ...process.env,
        MOCK_API_PORT: String(MOCK_API_PORT),
        JWT_ACCESS_SECRET: JWT_SECRET,
      },
    },
    {
      command: `pnpm exec next start -p ${APP_PORT}`,
      url: `http://localhost:${APP_PORT}/login`,
      reuseExistingServer: false,
      timeout: 60_000,
      env: {
        ...process.env,
        BASE_API_URL: `http://127.0.0.1:${MOCK_API_PORT}/api/v1`,
        JWT_ACCESS_SECRET: JWT_SECRET,
        DEMO_USER_EMAIL: "pilot@example.com",
        DEMO_USER_PASSWORD: "password123",
        DEMO_ADMIN_EMAIL: "admin@example.com",
        DEMO_ADMIN_PASSWORD: "password123",
      },
    },
  ],
});
