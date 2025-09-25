import { expect } from '@playwright/test';

export async function login(page) {
  await page.goto('https://hcpfrontendqa.rysun.in/');
  await page.getByRole('button', { name: 'Other Account using Username' }).click();
  await page.getByRole('textbox', { name: 'Username' }).fill('pratik');
  await page.getByRole('textbox', { name: 'Password' }).fill('Ganpati@1');
  await page.getByRole('button', { name: 'Login' }).click();

  // ✅ Wait for dashboard to load
  await page.waitForLoadState('networkidle');
  await expect(page.getByText(/Login Successful/i)).toBeVisible();
}
