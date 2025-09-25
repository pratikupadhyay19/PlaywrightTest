import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('https://hcpfrontendqa.rysun.in/');
  await page.getByRole('button', { name: 'Other Account using Username' }).click();
  await page.getByRole('textbox', { name: 'Username' }).click();
  await page.getByRole('textbox', { name: 'Username' }).fill('pratik');
  await page.getByRole('textbox', { name: 'Username' }).press('Tab');
  await page.getByRole('button', { name: 'Enter your registered username' }).press('Tab');
  await page.getByRole('textbox', { name: 'Password' }).fill('Ganpati@6');
  await page.getByRole('button', { name: 'Login' }).click();
  await page.getByRole('button', { name: 'PU' }).click();
  await page.getByRole('menuitem', { name: 'Change Password' }).click();
  await page.locator('#userProfileMenu div').first().click();
  await page.locator('#userProfileMenu div').first().click();
  await page.getByRole('textbox', { name: 'Current Password' }).fill('Ganpati@6');
  await page.getByRole('textbox', { name: 'Current Password' }).press('Tab');
  await page.locator('div').filter({ hasText: /^Current Password$/ }).getByRole('button').press('Tab');
  await page.getByRole('textbox', { name: 'New Password' }).fill('Ganpati@1');
  await page.getByRole('textbox', { name: 'New Password' }).press('Tab');
  await page.locator('div').filter({ hasText: /^New Password$/ }).getByRole('button').press('Tab');
  await page.getByRole('textbox', { name: 'Confirm Password' }).fill('Ganpati@1');
  await page.getByRole('textbox', { name: 'Confirm Password' }).press('Tab');
  await page.locator('div').filter({ hasText: /^Confirm Password$/ }).getByRole('button').press('Tab');
  await page.getByRole('button', { name: 'Update Password' }).click();
  });