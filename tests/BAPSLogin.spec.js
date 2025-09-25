import { test, expect } from '@playwright/test';

test('BAPS Login & Logout flow', async ({ browser }) => {
  const context = await browser.newContext({ ignoreHTTPSErrors: true });
  const page = await context.newPage();

  // Go to site
  await page.goto('https://bapsprakashwebsitedev.kcspl.in/', { waitUntil: 'domcontentloaded' });

  // Fill Email
  const emailInput = page.getByRole('textbox', { name: 'Email Address' });
  await expect(emailInput).toBeVisible();
  await emailInput.fill('test@gmail.com');

  // Fill Password
  const passwordInput = page.getByRole('textbox', { name: 'Password' });
  await expect(passwordInput).toBeVisible();
  await passwordInput.fill('admin@baps');

  // Click Sign In
  const signInBtn = page.getByRole('button', { name: 'Sign In' });
  await expect(signInBtn).toBeEnabled();
  await signInBtn.click();

  // ✅ Ensure loader overlay disappears
  await page.locator('.loader-overlay').first().waitFor({ state: 'detached', timeout: 10000 });

  // ✅ Wait for Admin menu button to appear
  const adminMenuBtn = page.getByRole('button', { name: /Admin \| Super Admin/i });
  await expect(adminMenuBtn).toBeVisible({ timeout: 10000 });
  await adminMenuBtn.click();

  // ✅ Wait for "Sign Out" link
  const signOutLink = page.getByRole('link', { name: /Sign Out/i });
  await expect(signOutLink).toBeVisible();
  await signOutLink.click();

  // ✅ Verify redirected back to login page
  await expect(page.getByRole('button', { name: 'Sign In' })).toBeVisible();

  // 🔹 Close the context at the very end
  await context.close();
});
