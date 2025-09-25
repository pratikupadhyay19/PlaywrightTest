import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('https://rysunintranetrevampwebsitestage.rysun.in:9090/intranet');
  await page.getByRole('link', { name: ' Others' }).click();
  await page.getByRole('textbox', { name: 'Username' }).click();
  await page.getByRole('textbox', { name: 'Username' }).fill('unnatipanchal');
  await page.getByRole('textbox', { name: 'Password' }).click();
  await page.getByRole('textbox', { name: 'Password' }).fill('123456');
  await page.getByRole('button', { name: 'Login' }).click();
  await page.getByText('TALK TO HR').click();
  await page.getByRole('button', { name: ' unnatipanchal ' }).click();
  await page.getByRole('menuitem', { name: 'Log Out' }).locator('a').click();
});