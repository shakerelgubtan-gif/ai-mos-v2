import { test, expect } from "@playwright/test";

test.describe("Language Switcher", () => {
  test("should switch from English to Arabic", async ({ page }) => {
    await page.goto("/en/login");
    
    // Check initial language is English
    await expect(page).toHaveURL(/\/en\/login/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    
    // Click language switcher
    await page.getByRole("button", { name: /English/ }).click();
    
    // Select Arabic
    await page.getByRole("button", { name: /العربية/ }).click();
    
    // Check URL changed to Arabic
    await expect(page).toHaveURL(/\/ar\/login/);
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  });

  test("should switch from Arabic to English", async ({ page }) => {
    await page.goto("/ar/login");
    
    // Check initial language is Arabic
    await expect(page).toHaveURL(/\/ar\/login/);
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    
    // Click language switcher
    await page.getByRole("button", { name: /العربية/ }).click();
    
    // Select English
    await page.getByRole("button", { name: /English/ }).click();
    
    // Check URL changed to English
    await expect(page).toHaveURL(/\/en\/login/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  });

  test("should preserve language across navigation", async ({ page }) => {
    // Start on Arabic login page
    await page.goto("/ar/login");
    
    // Navigate to onboarding (simulating successful login)
    await page.goto("/ar/onboarding");
    
    // Check language is still Arabic
    await expect(page).toHaveURL(/\/ar\/onboarding/);
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  });
});
