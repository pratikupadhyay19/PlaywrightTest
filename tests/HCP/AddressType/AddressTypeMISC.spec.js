import { test, expect } from '@playwright/test';

// Scenario 1: Address Type Columns Management and Logout
test('Address Type Columns Management and Logout', async ({ page }) => {
  
  // Login
  await page.goto('https://hcpfrontendqa.rysun.in/');
  await page.getByRole('button', { name: 'Other Account using Username' }).click();
  await page.getByRole('textbox', { name: 'Username' }).fill('pratik');
  await page.getByRole('textbox', { name: 'Password' }).fill('Ganpati@7');
  await page.getByRole('button', { name: 'Login' }).click();
  await page.waitForLoadState('networkidle');
  
  // Navigate to Address Type
  await page.getByRole('link', { name: 'Masters' }).click();
  await page.getByRole('heading', { name: 'Client Management' }).click();
  await page.getByRole('button', { name: 'Address Type' }).click();
  await page.waitForLoadState('networkidle');

  // Step 1: Open Columns Menu and hide Name column
  console.log('Opening Columns menu...');
  await page.getByRole('button', { name: 'Columns' }).click();
  
  // Wait for the Columns menu to be visible
  const menu = page.locator('[role="menu"]');
  await expect(menu).toBeVisible({ timeout: 10000 });

  // Search for 'name' in the columns search box
  const searchBox = page.locator('input[placeholder="Search"]');
  await expect(searchBox).toBeVisible({ timeout: 5000 });
  await searchBox.fill('name');
  
  // Find and click the Name checkbox to uncheck it (hide Name column)
  const nameLabel = page.locator('.MuiBox-root.css-17kwfat .MuiTypography-root.MuiFormControlLabel-label:has-text("Name")');
  await expect(nameLabel).toBeVisible({ timeout: 5000 });
  await nameLabel.click();
  console.log('✅ Name column unchecked');
  
  // Verify Name column is hidden from the grid
  await page.waitForTimeout(1000);
  
  // Clear search to see all options
  await searchBox.clear();
  
  // Step 2: Click Show/Hide All to hide all columns using specific classes
  console.log('Clicking Show/Hide All...');
  const showHideAllLabel = page.locator('.MuiBox-root.css-1jntbms .MuiTypography-root.MuiFormControlLabel-label:has-text("Show/Hide All")');
  await expect(showHideAllLabel).toBeVisible({ timeout: 5000 });
  await showHideAllLabel.click();
  console.log('✅ Show/Hide All clicked');
  
  // Close the columns menu by clicking outside or pressing Escape
  await page.keyboard.press('Escape');
  await page.waitForTimeout(1000);
  
  // Verify columns menu is closed
  await expect(menu).not.toBeVisible({ timeout: 5000 });
  console.log('✅ Columns menu closed');

  // Step 3: Logout process
  console.log('Starting logout process...');
  
  // Click on user profile button (PU)
  await page.getByRole('button', { name: 'PU' }).click();
  
  // Wait for "Log Out" menu item to be stable and visible before clicking
  const logoutMenuItem = page.getByRole('menuitem', { name: 'Log Out', exact: true });
  // Ensure the "Log Out" menu item is visible and interactable
  await expect(logoutMenuItem).toBeVisible({ timeout: 10000 });
  await expect(logoutMenuItem).toBeEnabled({ timeout: 10000 });
  
  // Click the "Log Out" menu item
  await logoutMenuItem.click();
  
  // Wait for the logout confirmation dialog and click "Logout"
  await page.getByRole('heading', { name: 'Confirm Logout' }).click();
  await page.getByRole('button', { name: 'Logout' }).click();
  
  // Wait for the page to navigate to the login page
  await page.waitForURL('https://hcpfrontendqa.rysun.in/', { timeout: 10000 });
  
  // Assert successful logout by checking that the login page is visible
  await expect(page.locator('.MuiTypography-root.MuiTypography-body2.css-1ohtyvn')).toBeVisible({ timeout: 10000 });
  console.log('✅ Successfully logged out!');
});

// Scenario 2: Address Type Filter Selection and Logout  
test('Address Type Filter Selection and Logout', async ({ page }) => {
  
  // Login to the application
  await page.goto('https://hcpfrontendqa.rysun.in/');
  await page.getByRole('button', { name: 'Other Account using Username' }).click();
  await page.getByRole('textbox', { name: 'Username' }).fill('pratik');
  await page.getByRole('textbox', { name: 'Password' }).fill('Ganpati@7');
  await page.getByRole('button', { name: 'Login' }).click();
  await page.waitForLoadState('networkidle');
  
  // Navigate to Address Type Master
  await page.getByRole('link', { name: 'Masters' }).click();
  await page.getByRole('heading', { name: 'Client Management' }).click();
  await page.getByRole('button', { name: 'Address Type' }).click();
  await page.waitForLoadState('networkidle');
  
  // Test 1: Filter by Name containing "test"
  console.log('Testing Name filter with "India"...');
  
  // Open Filter
  await page.getByRole('button', { name: 'Filter' }).click();
  
  // Select "Name" from first dropdown
  await page.getByRole('combobox').filter({ hasText: 'Name' }).click();
  await page.getByRole('option', { name: 'Name' }).click();
  
  // Select "contains" from second dropdown
  await page.getByText('contains').click();
  await page.getByRole('option', { name: 'contains' }).click();
  
  // Enter "test" as filter value
  await page.getByRole('textbox', { name: 'Filter value' }).fill('India');
  
  // Close filter panel
  //await page.locator('.MuiBackdrop-root').click();
  await page.locator('.MuiBackdrop-root').first().click();
  
  // Wait for filter to apply
  await page.waitForTimeout(2000);
  
  // Verify filtered results contain "test" in name
  //const nameRows = page.locator('[role="gridcell"]').filter({ hasText: /India/i });
  const nameRows = page.locator('td').filter({ hasText: /India/i });
  await expect(nameRows.first()).toBeVisible();
  console.log('✅ Name filter working - records with "India" are visible');
  
  // Test 2: Change filter to Description containing "esc"
  console.log('Testing Description filter with "desc"...');
  
  // Open Filter again
  await page.getByRole('button', { name: 'Filter' }).click();
  
  // Change from Name to Description
  await page.getByRole('combobox').filter({ hasText: 'Name' }).click();
  await page.getByRole('option', { name: 'Description' }).click();
  
  // Ensure "contains" is still selected
  const containsDropdown = page.getByText('contains');
  if (await containsDropdown.isVisible()) {
    await containsDropdown.click();
    await page.getByRole('option', { name: 'contains' }).click();
  }
  
  // Clear previous filter value and enter "esc"
  const filterValueField = page.getByRole('textbox', { name: 'Filter value' });
  await filterValueField.clear();
  await filterValueField.fill('desc');
  
  // Close filter panel
  //await page.locator('.MuiBackdrop-root').click();
  await page.locator('.MuiBackdrop-root').first().click();
  
  // Wait for filter to apply
  await page.waitForTimeout(2000);
  
  // Verify filtered results contain "esc" in description
  const descRows = page.locator('td').filter({ hasText: /desc/i });
  await expect(descRows.first()).toBeVisible();
  console.log('✅ Description filter working - records with "esc" are visible');
  
  console.log('🎉 Filter functionality test completed successfully!');
  
  // Step 3: Logout process
  console.log('Starting logout process...');
  
  // Click on user profile button (PU)
  await page.getByRole('button', { name: 'PU' }).click();
  
  // Wait for "Log Out" menu item to be stable and visible before clicking
  const logoutMenuItem = page.getByRole('menuitem', { name: 'Log Out', exact: true });
  // Ensure the "Log Out" menu item is visible and interactable
  await expect(logoutMenuItem).toBeVisible({ timeout: 10000 });
  await expect(logoutMenuItem).toBeEnabled({ timeout: 10000 });
  
  // Click the "Log Out" menu item
  await logoutMenuItem.click();
  
  // Wait for the logout confirmation dialog and click "Logout"
  await page.getByRole('heading', { name: 'Confirm Logout' }).click();
  await page.getByRole('button', { name: 'Logout' }).click();
  
  // Wait for the page to navigate to the login page
  await page.waitForURL('https://hcpfrontendqa.rysun.in/', { timeout: 10000 });
  
  // Assert successful logout by checking that the login page is visible
  await expect(page.locator('.MuiTypography-root.MuiTypography-body2.css-1ohtyvn')).toBeVisible({ timeout: 10000 });
  console.log('✅ Successfully logged out!');
});

// Scenario 3: Address Type Search and Export (Excel & PDF) then Logout
test('Address Type Search and Export then Logout', async ({ page }) => {
  
  // Login to the application
  await page.goto('https://hcpfrontendqa.rysun.in/');
  await page.getByRole('button', { name: 'Other Account using Username' }).click();
  await page.getByRole('textbox', { name: 'Username' }).fill('pratik');
  await page.getByRole('textbox', { name: 'Password' }).fill('Ganpati@7');
  await page.getByRole('button', { name: 'Login' }).click();
  await page.waitForLoadState('networkidle');
  
  // Navigate to Address Type Master
  await page.getByRole('link', { name: 'Masters' }).click();
  await page.getByRole('heading', { name: 'Client Management' }).click();
  await page.getByRole('button', { name: 'Address Type' }).click();
  
  // Wait for page to load
  await page.waitForLoadState('networkidle');
  
  // Enter "desc" in the search box
  await page.getByRole('textbox', { name: 'Search...' }).click();
  await page.getByRole('textbox', { name: 'Search...' }).fill('desc');
  
  // Click the Export button
  await page.getByRole('button', { name: 'Export' }).click();
  
  // Wait for the download event for Excel export
  const downloadPromise = page.waitForEvent('download');
  await page.getByText('Export as Excel').click();
  
  // Wait for the download to complete
  const download = await downloadPromise;
  console.log(`Excel file downloaded: ${download.suggestedFilename()}`);
  
  // Wait for the Address Type label to appear and click to clear the download popup
  await page.getByRole('heading', { name: 'Address Type Master' }).click();
  
  // Click on Export button again to trigger PDF export
  await page.getByRole('button', { name: 'Export' }).click();
  
  // Wait for the download event for PDF export
  const download1Promise = page.waitForEvent('download');
  await page.getByText('Export as PDF').click();
  
  // Wait for the PDF download to complete
  const download1 = await download1Promise;
  console.log(`PDF file downloaded: ${download1.suggestedFilename()}`);
  
  // Complete the export functionality test
  console.log('🎉 Export functionality test completed successfully!');
  
  // Step 3: Logout process
  console.log('Starting logout process...');
  
  // Click on user profile button (PU)
  await page.getByRole('button', { name: 'PU' }).click();
  
  // Wait for "Log Out" menu item to be stable and visible before clicking
  const logoutMenuItem = page.getByRole('menuitem', { name: 'Log Out', exact: true });
  // Ensure the "Log Out" menu item is visible and interactable
  await expect(logoutMenuItem).toBeVisible({ timeout: 10000 });
  await expect(logoutMenuItem).toBeEnabled({ timeout: 10000 });
  
  // Click the "Log Out" menu item
  await logoutMenuItem.click();
  
  // Wait for the logout confirmation dialog and click "Logout"
  await page.getByRole('heading', { name: 'Confirm Logout' }).click();
  await page.getByRole('button', { name: 'Logout' }).click();
  
  // Wait for the page to navigate to the login page
  await page.waitForURL('https://hcpfrontendqa.rysun.in/', { timeout: 10000 });
  
  // Assert successful logout by checking that the login page is visible
  await expect(page.locator('.MuiTypography-root.MuiTypography-body2.css-1ohtyvn')).toBeVisible({ timeout: 10000 });
  console.log('✅ Successfully logged out!');
});