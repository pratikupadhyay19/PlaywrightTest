import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('https://hcpfrontendqa.rysun.in/');
  await page.getByRole('button', { name: 'Other Account using Username' }).click();
  await page.getByRole('textbox', { name: 'Username' }).click();
  await page.getByRole('textbox', { name: 'Username' }).fill('Pratik');
  await page.getByRole('textbox', { name: 'Username' }).press('Tab');
  await page.getByRole('button', { name: 'Enter your registered username' }).press('Tab');
  await page.getByRole('textbox', { name: 'Password' }).fill('Ganpati@1');
  await page.getByRole('button', { name: 'Login' }).click();
  await page.getByRole('button', { name: 'PU' }).click();
  await page.getByRole('menuitem', { name: 'Log Out', exact: true }).click();
  await page.getByRole('heading', { name: 'Confirm Logout' }).click();
  await page.getByRole('button', { name: 'Logout' }).click();
});