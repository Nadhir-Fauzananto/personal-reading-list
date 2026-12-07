import { test, expect } from "@playwright/test"

test("a new user can register, then log in, and reach the dashboard", async ({ page }) => {
    const uniqueEmail = `e2e-${Date.now()}@example.com`
    const password = "test-password-123"

    await page.goto("/register")
    await page.fill("#name", "E2E Test User")
    await page.fill("#email", uniqueEmail)
    await page.fill("#password", password)
    await page.fill("#confirmPassword", password)
    await page.click('button[type="submit"]')

    await expect(page).toHaveURL(/\/login/)

    await page.fill("#email", uniqueEmail)
    await page.fill("#password", password)
    await page.click('button[type="submit"]')

    await expect(page).toHaveURL(/\/books/)
    await expect(page.getByRole("heading", { name: "My Reading List" })).toBeVisible()
})
