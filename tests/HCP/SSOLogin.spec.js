import { test, expect } from '@playwright/test';

test('HCP SSO login (email → password → back to app)', async ({ page, context }) => {
  test.setTimeout(120_000);

  const EMAIL = 'pratik.upadhyay@rysun.com';
  const PASSWORD = 'Kcsprt@123';

  // Step 1: go to HCP
  await page.goto('https://hcpfrontendqa.rysun.in/', { waitUntil: 'domcontentloaded' });

  // Step 2: click the SSO button
  const popupPromise = context.waitForEvent('page').catch(() => null);
  await page.getByRole('button', { name: 'Username@hcp.co.in' }).click();

  // Step 3: attach to auth page
  let authPage = await popupPromise;
  if (!authPage) authPage = page;
  await authPage.bringToFront();

  // Step 4: wait for email input (Microsoft is usually #i0116)
  const emailInput = authPage.locator('#i0116');
  await emailInput.waitFor({ state: 'visible', timeout: 30_000 });
  await emailInput.fill(EMAIL);
  await authPage.getByRole('button', { name: /next/i }).click();

  // Step 5: password input (Microsoft is usually #i0118)
  const pwdInput = authPage.locator('#i0118');
  await pwdInput.waitFor({ state: 'visible', timeout: 30_000 });
  await pwdInput.fill(PASSWORD);
  await authPage.getByRole('button', { name: /^sign in$/i }).click();

  // Step 6: “Stay signed in?”
  const yesBtn = authPage.getByRole('button', { name: /^yes$/i });
  if (await yesBtn.isVisible().catch(() => false)) {
    await yesBtn.click();
  }

  // Step 7: back in HCP app
  await page.waitForURL(/hcpfrontendqa\.rysun\.in/i, { timeout: 60_000 });
  await expect(page.getByRole('button', { name: /^pu$/i })).toBeVisible({ timeout: 60_000 });
});
