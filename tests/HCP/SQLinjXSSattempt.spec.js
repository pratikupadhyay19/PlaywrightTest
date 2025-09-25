import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('https://hcpfrontendqa.rysun.in/');
  await page.getByRole('button', { name: 'Other Account using Username' }).click();
  await page.getByRole('textbox', { name: 'Username' }).click();
  await page.getByRole('textbox', { name: 'Username' }).fill('\' OR \'1\'=\'1');
  await page.getByRole('textbox', { name: 'Username' }).press('Tab');
  await page.getByRole('button', { name: 'Enter your registered username' }).press('Tab');
  await page.getByRole('textbox', { name: 'Password' }).fill('Ganpati@1');
  await page.getByRole('textbox', { name: 'Password' }).press('Tab');
  await page.locator('div').filter({ hasText: /^Password$/ }).getByRole('button').press('Tab');
  await page.getByRole('button', { name: 'Forgot password?' }).press('Tab');
  await page.getByRole('button', { name: 'Login' }).click();
  await page.getByText('Invalid username or password').click();
  await page.getByRole('textbox', { name: 'Password' }).click();
  await page.getByRole('textbox', { name: 'Password' }).fill('');
  await page.getByRole('textbox', { name: 'Password' }).click();
  await page.getByRole('textbox', { name: 'Username' }).click();
  await page.getByRole('textbox', { name: 'Username' }).fill('');
  await page.getByRole('textbox', { name: 'Username' }).click();
  await page.getByRole('textbox', { name: 'Username' }).fill('<script>alert(1)</script>');
  await page.getByRole('textbox', { name: 'Password' }).click();
  await page.getByRole('textbox', { name: 'Password' }).fill('Ganpati@1');
  await page.getByRole('button', { name: 'Login' }).click();
  await page.getByText('Invalid username or password').click();
});