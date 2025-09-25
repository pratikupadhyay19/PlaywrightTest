import { test, expect } from '@playwright/test';

test('Project access and details flow', async ({ page }) => {
  // Login
  await page.goto('https://rysunintranetrevampwebsitestage.rysun.in:9090/intranet');
  await page.getByRole('link', { name: ' Others' }).click();
  await page.getByRole('textbox', { name: 'Username' }).fill('pratikupadhyay');
  await page.getByRole('textbox', { name: 'Password' }).fill('123456');
  await page.getByRole('button', { name: 'Login' }).click();

  // Navigate to Projects
  await page.locator('a').filter({ hasText: 'PROJECT OPERATIONS' }).click();
  await page.getByRole('link', { name: ' Projects' }).click();

  // Set filters
  await page.getByRole('button', { name: 'Select Group' }).click();
  await page.getByRole('option', { name: 'Client' }).click();
  
  await page.locator('div').filter({ hasText: /^ALLALL$/ }).getByRole('button').click();
  await page.getByRole('option', { name: 'ALL', exact: true }).click();
  
  await page.getByRole('button', { name: 'Select Project' }).click();
  await page.locator('.p-dropdown-filter').click();
  await page.getByText('ASHLEY Corp Sales.').click();
  
  // Search and verify results
  await page.getByRole('button', { name: 'Search' }).click();
  
  // Attempt to access closed project and verify error message
  await page.getByRole('button', { name: 'KCS-1819-' }).click();
  await expect(page.locator('text=You do not have access to edit project')).toBeVisible();
  
  // Open project details via action menu
  await page.locator('tr').filter({ hasText: 'KCS-1819-' }).locator('.pi-ellipsis-h').click();
  await page.getByRole('menuitem', { name: 'Project Details' }).click();
  
  // Verify popup opened and close it
  await expect(page.locator('text=View Project Details')).toBeVisible();
  await page.getByRole('button', { name: 'Close' }).first().click();
});