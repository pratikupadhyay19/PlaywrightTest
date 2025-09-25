import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('https://hcpfrontendqa.rysun.in/');
  await page.getByRole('button', { name: 'Other Account using Username' }).click();
  await page.getByRole('button', { name: 'Forgot password?' }).click();
  await page.getByRole('textbox', { name: 'Registered User Name' }).click();
  await page.getByRole('textbox', { name: 'Registered User Name' }).fill('pratik.upadhyay@rysun.com');
  await page.getByRole('button', { name: 'Submit' }).click();
  await page.getByText('Reset Password Link Shared On').click();
});