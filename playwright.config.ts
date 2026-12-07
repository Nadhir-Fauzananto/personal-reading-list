import { defineConfig, devices } from "@playwright/test"

export default defineConfig({
    testDir: "./e2e",
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,
    workers: process.env.CI ? 1 : undefined,
    reporter: "list",
    use: {
        baseURL: "http://localhost:3001",
        trace: "on-first-retry"
    },
    projects: [
        {
            name: "chromium",
            use: {...devices["Desktop Chrome"]}
        }
    ],
    webServer: {
        // runs on a separate port against .env.test, deliberately never reused,
        // so E2E tests never accidentally run against the real dev server/DB
        // that may already be running on port 3000.
        command: "npx dotenv -e .env.test -- npx next dev -p 3001",
        url: "http://localhost:3001",
        reuseExistingServer: false,
        timeout: 60_000
    }
})
