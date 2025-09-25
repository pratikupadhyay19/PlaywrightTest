import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('https://rysunintranetrevampwebsitestage.rysun.in:9090/intranet');
  await page.getByRole('link', { name: ' Others' }).click();
  await page.getByRole('textbox', { name: 'Username' }).click();
  await page.getByRole('textbox', { name: 'Username' }).fill('pratikupadhyay');
  await page.getByRole('textbox', { name: 'Username' }).press('Tab');
  await page.getByRole('textbox', { name: 'Password' }).fill('123456');
  await page.getByRole('button', { name: 'Login' }).click();
  await page.locator('a').filter({ hasText: 'PROJECT OPERATIONS' }).click();
  await page.getByRole('link', { name: ' Projects' }).click();
  await page.getByRole('button', { name: 'Select Project' }).click();
  await page.getByText('Rysun QC').click();
  await page.getByRole('button', { name: 'Select Group' }).click();
  await page.getByRole('option', { name: 'All' }).click();
  await page.getByRole('radio', { name: 'KCS' }).check();
  await page.getByRole('cell', { name: 'Rysun QC' }).locator('span').click();
});