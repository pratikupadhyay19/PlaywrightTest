import { test, expect } from '@playwright/test';

test('Login → Dashboard → Change Password (assert via MUI subtitle)', async ({ page }) => {
  // 1) Go to login
  await page.goto('https://hcpfrontendqa.rysun.in/', { waitUntil: 'domcontentloaded' });

  // 2) Pick username-based login
  await page.getByRole('button', { name: /other account using username/i }).click();

  // 3) Fill credentials
  await page.getByRole('textbox', { name: /username/i }).fill('pratik');
  await page.getByRole('textbox', { name: /password/i }).fill('Ganpati@6');

  // 4) Login (no Enter key — prevents racing)
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'networkidle' }),
    page.getByRole('button', { name: /login/i }).click()
  ]);

  // 5) Open user menu (PU initials). If the accessible name varies, loosen as needed.
  const userButton = page.getByRole('button', { name: /^pu$/i });
  await expect(userButton).toBeVisible();
  await userButton.click();

  // 6) Navigate to Change Password
  await page.getByRole('menuitem', { name: /change password/i }).click();

  // 7) Assert Change Password page using the provided MUI class
  //    Primary: class + text; Fallback: visible text only
  const changePwdSubtitle = page
    .locator('.MuiTypography-root.MuiTypography-subtitle1.css-1vomvpl')
    .filter({ hasText: /change password/i });

  // Try class+text first
  try {
    await expect(changePwdSubtitle).toBeVisible({ timeout: 10000 });
  } catch {
    // Fallback in case class name changes due to MUI hashing
    await expect(page.getByText(/^\s*change password\s*$/i)).toBeVisible({ timeout: 10000 });
  }

  // (Optional) extra sanity: heading or URL
  // await expect(page).toHaveURL(/change[- ]?password/i);
});
