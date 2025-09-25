import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('https://hcpfrontendqa.rysun.in/');
  await page.getByRole('button', { name: 'Other Account using Username' }).click();
  await page.getByRole('textbox', { name: 'Username' }).click();
  await page.getByRole('textbox', { name: 'Username' }).fill('longuser_longuser_longuser_longuser_longuser_longuser_longuser_longuser_longuser_longuser_longuser_longuser_longuser_longuser_longuser_longuser_longuser_longuser_longuser_longuser_longuser_longuser_longuser');
  await page.getByRole('textbox', { name: 'Password' }).click();
  await page.getByRole('textbox', { name: 'Password' }).fill('Ganpati@1');
  await page.getByRole('button', { name: 'Login' }).click();
  await page.getByText('Username is too long').click();
  await page.getByRole('textbox', { name: 'Password' }).click();
  await page.getByRole('textbox', { name: 'Password' }).fill('');
  await page.getByRole('textbox', { name: 'Username' }).click();
  await page.getByRole('textbox', { name: 'Username' }).press('End');
  await page.getByRole('textbox', { name: 'Username' }).press('Shift+Home');
  await page.getByRole('textbox', { name: 'Username' }).fill('');
  await page.getByRole('textbox', { name: 'Username' }).click();
  await page.getByRole('textbox', { name: 'Username' }).fill('P@ssw0rd!#2025$Secure*P@ssw0rd!#2025$Secure*P@ssw0rd!#2025$Secure*P@ssw0rd!#2025$Secure*P@ssw0rd!#2025$Secure*P@ssw0rd!#2025$Secure*');
  await page.getByRole('textbox', { name: 'Password' }).click();
  await page.getByRole('textbox', { name: 'Password' }).press('Shift+Tab');
  await page.getByRole('button', { name: 'Enter your registered username' }).press('Shift+Tab');
  await page.getByRole('textbox', { name: 'Username' }).fill('pratik');
  await page.getByRole('textbox', { name: 'Username' }).press('Tab');
  await page.getByRole('button', { name: 'Enter your registered username' }).press('Tab');
  await page.getByRole('textbox', { name: 'Password' }).fill('P@ssw0rd!#2025$Secure*P@ssw0rd!#2025$Secure*P@ssw0rd!#2025$Secure*P@ssw0rd!#2025$Secure*P@ssw0rd!#2025$Secure*P@ssw0rd!#2025$Secure*');
  await page.getByRole('button', { name: 'Login' }).click();
  await page.getByText('Password is too long').click();
});