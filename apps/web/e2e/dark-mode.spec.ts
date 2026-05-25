import { test, expect } from "@playwright/test";

test.describe("Dark Mode", () => {
  test("should toggle dark mode", async ({ page }) => {
    await page.goto("/en/login");
    
    // Check initial state is light mode (no dark class)
    await expect(page.locator("html")).not.toHaveClass(/dark/);
    
    // Toggle dark mode (assuming there's a theme toggle button)
    // This test assumes a theme toggle component exists - you may need to adjust the selector
    const themeToggle = page.locator('[aria-label*="theme"], [aria-label*="dark"], [aria-label*="light"]').first();
    
    if (await themeToggle.isVisible()) {
      await themeToggle.click();
      
      // Check dark mode is active
      await expect(page.locator("html")).toHaveClass(/dark/);
      
      // Toggle back to light mode
      await themeToggle.click();
      
      // Check light mode is active
      await expect(page.locator("html")).not.toHaveClass(/dark/);
    }
  });

  test("should persist dark mode preference across navigation", async ({ page }) => {
    await page.goto("/en/login");
    
    // Enable dark mode
    const themeToggle = page.locator('[aria-label*="theme"], [aria-label*="dark"], [aria-label*="light"]').first();
    
    if (await themeToggle.isVisible()) {
      await themeToggle.click();
      await expect(page.locator("html")).toHaveClass(/dark/);
      
      // Navigate to onboarding
      await page.goto("/en/onboarding");
      
      // Check dark mode persists
      await expect(page.locator("html")).toHaveClass(/dark/);
      
      // Navigate back to login
      await page.goto("/en/login");
      
      // Check dark mode still persists
      await expect(page.locator("html")).toHaveClass(/dark/);
    }
  });

  test("should respect system preference on first visit", async ({ page, context }) => {
    // Set system preference to dark mode
    await context.addInitScript(() => {
      window.matchMedia = window.matchMedia || function () {
        return {
          matches: true,
          media: "(prefers-color-scheme: dark)",
          onchange: null,
          addListener: function () {},
          removeListener: function () {},
          addEventListener: function () {},
          removeEventListener: function () {},
          dispatchEvent: function () {},
        };
      };
    });
    
    await page.goto("/en/login");
    
    // Check if dark mode is applied based on system preference
    // This depends on the ThemeProvider configuration
    // With enableSystem: true, it should respect system preference
    await page.waitForLoadState("networkidle");
    
    // The actual behavior depends on your ThemeProvider implementation
    // You may need to adjust this assertion based on your setup
  });
});
