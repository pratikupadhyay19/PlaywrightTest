import { test, expect } from '@playwright/test';

// Scenario 1: Document Category Columns Management and Logout
test('Document Category Columns Management and Logout', async ({ page }) => {
  const columnName = 'Name';

  // Login
  await page.goto('https://hcpfrontendqa.rysun.in/');
  await page.getByRole('button', { name: 'Other Account using Username' }).click();
  await page.getByRole('textbox', { name: 'Username' }).fill('pratik');
  await page.getByRole('textbox', { name: 'Password' }).fill('Ganpati@7');
  await page.getByRole('button', { name: 'Login' }).click();
  await page.waitForLoadState('networkidle');

  // Navigate to Document Category
  await page.getByRole('link', { name: 'Masters' }).click();
  await page.getByRole('heading', { name: 'Client Management' }).click();
  await page.getByRole('button', { name: 'Document Category' }).click();
  await page.waitForLoadState('networkidle');

  // Open Columns Menu
  await page.getByRole('button', { name: 'Columns' }).click();
  const menu = page.locator('[role="menu"]');
  await expect(menu).toBeVisible({ timeout: 10000 });

  // Search for 'Name' column and uncheck it
  const searchBox = page.locator('input[placeholder="Search"]');
  await searchBox.fill(columnName);
  const nameLabel = page.locator(`.MuiTypography-root.MuiFormControlLabel-label:has-text("${columnName}")`);
  await expect(nameLabel).toBeVisible({ timeout: 5000 });
  await nameLabel.click();
  console.log(`✅ ${columnName} column unchecked`);
  await searchBox.clear();

  // Click Show/Hide All
  const showHideAllLabel = page.locator('.MuiTypography-root.MuiFormControlLabel-label:has-text("Show/Hide All")');
  await expect(showHideAllLabel).toBeVisible({ timeout: 5000 });
  await showHideAllLabel.click();
  console.log('✅ Show/Hide All clicked');

  // Close the columns menu
  await page.keyboard.press('Escape');
  await expect(menu).not.toBeVisible({ timeout: 5000 });
  console.log('✅ Columns menu closed');

  // Logout
  await page.getByRole('button', { name: 'PU' }).click();
  const logoutMenuItem = page.getByRole('menuitem', { name: 'Log Out', exact: true });
  await expect(logoutMenuItem).toBeVisible({ timeout: 10000 });
  await logoutMenuItem.click();
  await page.getByRole('heading', { name: 'Confirm Logout' }).click();
  await page.getByRole('button', { name: 'Logout' }).click();
  await page.waitForURL('https://hcpfrontendqa.rysun.in/');
  await expect(page.locator('.MuiTypography-root.MuiTypography-body2.css-1ohtyvn')).toBeVisible();
  console.log('✅ Successfully logged out!');
});

// Scenario 2: Document Category Filter Selection and Logout
test('Document Category Filter Selection and Logout', async ({ page }) => {
  await page.goto('https://hcpfrontendqa.rysun.in/');
  await page.getByRole('button', { name: 'Other Account using Username' }).click();
  await page.getByRole('textbox', { name: 'Username' }).fill('pratik');
  await page.getByRole('textbox', { name: 'Password' }).fill('Ganpati@7');
  await page.getByRole('button', { name: 'Login' }).click();
  await page.waitForLoadState('networkidle');

  // Navigate to Document Category
  await page.getByRole('link', { name: 'Masters' }).click();
  await page.getByRole('heading', { name: 'Client Management' }).click();
  await page.getByRole('button', { name: 'Document Category' }).click();
  await page.waitForLoadState('networkidle');

  // Filter by Name
  await page.getByRole('button', { name: 'Filter' }).click();
  await page.getByRole('combobox').filter({ hasText: 'Name' }).click();
  await page.getByRole('option', { name: 'Name' }).click();
  await page.getByText('contains').click();
  await page.getByRole('option', { name: 'contains' }).click();
  await page.getByRole('textbox', { name: 'Filter value' }).fill('document category');
  await page.locator('.MuiBackdrop-root').first().click();
  await page.waitForTimeout(2000);

  const nameRows = page.locator('td').filter({ hasText: /document category/i });
  await expect(nameRows.first()).toBeVisible();
  console.log('✅ Name filter working');

  // Filter by Description
  await page.getByRole('button', { name: 'Filter' }).click();
  await page.getByRole('combobox').filter({ hasText: 'Name' }).click();
  await page.getByRole('option', { name: 'Description' }).click();
  const containsDropdown = page.getByText('contains');
  if (await containsDropdown.isVisible()) {
    await containsDropdown.click();
    await page.getByRole('option', { name: 'contains' }).click();
  }
  const filterValueField = page.getByRole('textbox', { name: 'Filter value' });
  await filterValueField.clear();
  await filterValueField.fill('document category');
  await page.locator('.MuiBackdrop-root').first().click();
  await page.waitForTimeout(2000);

  const descRows = page.locator('td').filter({ hasText: /document category/i });
  await expect(descRows.first()).toBeVisible();
  console.log('✅ Description filter working');

  // Logout
  await page.getByRole('button', { name: 'PU' }).click();
  const logoutMenuItem = page.getByRole('menuitem', { name: 'Log Out', exact: true });
  await expect(logoutMenuItem).toBeVisible({ timeout: 10000 });
  await logoutMenuItem.click();
  await page.getByRole('heading', { name: 'Confirm Logout' }).click();
  await page.getByRole('button', { name: 'Logout' }).click();
  await page.waitForURL('https://hcpfrontendqa.rysun.in/');
  await expect(page.locator('.MuiTypography-root.MuiTypography-body2.css-1ohtyvn')).toBeVisible();
  console.log('✅ Successfully logged out!');
});

// Scenario 3: Document Category Search and Export then Logout
test('Document Category Search and Export then Logout', async ({ page }) => {
  await page.goto('https://hcpfrontendqa.rysun.in/');
  await page.getByRole('button', { name: 'Other Account using Username' }).click();
  await page.getByRole('textbox', { name: 'Username' }).fill('pratik');
  await page.getByRole('textbox', { name: 'Password' }).fill('Ganpati@7');
  await page.getByRole('button', { name: 'Login' }).click();
  await page.waitForLoadState('networkidle');

  // Navigate to Document Category
  await page.getByRole('link', { name: 'Masters' }).click();
  await page.getByRole('heading', { name: 'Client Management' }).click();
  await page.getByRole('button', { name: 'Document Category' }).click();
  await page.waitForLoadState('networkidle');

  // Search
  await page.getByRole('textbox', { name: 'Search...' }).click();
  await page.getByRole('textbox', { name: 'Search...' }).fill('document category');

  // Export Excel
  await page.getByRole('button', { name: 'Export' }).click();
  const downloadPromise = page.waitForEvent('download');
  await page.getByText('Export as Excel').click();
  const download = await downloadPromise;
  console.log(`Excel file downloaded: ${download.suggestedFilename()}`);

  await page.getByRole('heading', { name: 'Document Category Master' }).click();

  // Export PDF
  await page.getByRole('button', { name: 'Export' }).click();
  const download1Promise = page.waitForEvent('download');
  await page.getByText('Export as PDF').click();
  const download1 = await download1Promise;
  console.log(`PDF file downloaded: ${download1.suggestedFilename()}`);

  // Logout
  await page.getByRole('button', { name: 'PU' }).click();
  const logoutMenuItem = page.getByRole('menuitem', { name: 'Log Out', exact: true });
  await expect(logoutMenuItem).toBeVisible({ timeout: 10000 });
  await logoutMenuItem.click();
  await page.getByRole('heading', { name: 'Confirm Logout' }).click();
  await page.getByRole('button', { name: 'Logout' }).click();
  await page.waitForURL('https://hcpfrontendqa.rysun.in/');
  await expect(page.locator('.MuiTypography-root.MuiTypography-body2.css-1ohtyvn')).toBeVisible();
  console.log('✅ Successfully logged out!');
});
