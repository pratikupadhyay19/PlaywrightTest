import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('https://bapsprakashwebsitedev.kcspl.in/');
  await page.getByRole('textbox', { name: 'Email Address' }).click();
  await page.getByRole('textbox', { name: 'Email Address' }).fill('test@gmail.com');
  await page.getByRole('textbox', { name: 'Email Address' }).press('Tab');
  await page.getByRole('textbox', { name: 'Password' }).fill('admin@baps');
  await page.getByRole('button', { name: 'Sign In' }).click();
  await page.getByRole('row', { name: '1 Test News 22082025  En 25' }).getByRole('button').nth(2).click();
  await page.getByRole('button', { name: 'Delete' }).click();
});