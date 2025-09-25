import { test, expect } from '@playwright/test';

test('Login, My Leaves, and Logout', async ({ page }) => {
  // Step 1: Login
  await page.goto('https://rysunintranetrevampwebsitestage.rysun.in:9090/intranet');
  await page.getByRole('link', { name: ' Others' }).click();
  await page.getByRole('textbox', { name: 'Username' }).fill('pratikupadhyay');
  await page.getByRole('textbox', { name: 'Password' }).fill('123456');
  await page.getByRole('button', { name: 'Login' }).click();
  
  // Wait for dashboard to load
  await page.waitForLoadState('networkidle');
  
  // Step 2: Click on My Leaves
  // Try multiple selectors for MY LEAVES
  try {
    await page.getByText('MY LEAVES').click();
  } catch (error) {
    // If exact text doesn't work, try case-insensitive
    try {
      await page.locator('text=/my leaves/i').click();
    } catch (error2) {
      // If still not found, try partial match
      await page.locator('*:has-text("LEAVES")').first().click();
    }
  }
  
  // Wait for My Leaves page to load
  await page.waitForLoadState('networkidle');
  
  // Step 3: Logout
  await page.getByRole('button', { name: ' pratikupadhyay ' }).click();
  await page.getByRole('menuitem', { name: 'Log Out' }).locator('a').click();
  
  // Wait for logout to complete
  await page.waitForLoadState('networkidle');
});