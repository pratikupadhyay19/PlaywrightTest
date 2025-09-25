import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('https://www.rysun.com/digital-consulting/');
  await page.getByRole('textbox', { name: 'First Name*' }).click();
  await page.getByRole('textbox', { name: 'First Name*' }).fill('Pratik');
  await page.getByRole('textbox', { name: 'First Name*' }).press('Tab');
  await page.getByRole('textbox', { name: 'Last Name*' }).fill('Upadhyay');
  await page.getByRole('textbox', { name: 'Last Name*' }).press('Tab');
  await page.getByRole('textbox', { name: 'Email*' }).fill('pratik.upadhyay@rysun.com');
  await page.getByRole('textbox', { name: 'Email*' }).press('Tab');
  await page.getByRole('textbox', { name: 'Phone Number*' }).click();
  await page.getByRole('textbox', { name: 'Phone Number*' }).fill('9601136833');
  await page.getByRole('textbox', { name: 'Message*' }).fill('Test data into get in touch form');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Submit' }).click();
  await page.goto('https://www.rysun.com/thank-you/');
  await page.getByRole('heading', { name: 'Thank You! Your Request Has' }).click();
});