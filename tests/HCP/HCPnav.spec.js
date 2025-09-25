import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('https://hcpfrontendqa.rysun.in/');
  await page.getByRole('button', { name: 'Other Account using Username' }).click();
  await page.getByRole('textbox', { name: 'Username' }).click();
  await page.getByRole('textbox', { name: 'Username' }).fill('pratik');
  await page.getByRole('textbox', { name: 'Username' }).press('Tab');
  await page.getByRole('button', { name: 'Enter your registered username' }).press('Tab');
  await page.getByRole('textbox', { name: 'Password' }).fill('Ganpati@1');
  await page.getByRole('button', { name: 'Login' }).click();
  await page.getByText('Manage Profile').click();
  await page.getByText('Log Out', { exact: true }).click();
  await page.getByRole('heading', { name: 'Are you sure you want to' }).click();
  await page.getByRole('button', { name: 'Yes' }).click();
});