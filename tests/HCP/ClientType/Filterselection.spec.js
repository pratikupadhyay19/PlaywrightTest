import { test, expect } from '@playwright/test';

test('Client Type Filter Functionality Test', async ({ page }) => {
  
  // Login to the application
  await page.goto('https://hcpfrontendqa.rysun.in/');
  await page.getByRole('button', { name: 'Other Account using Username' }).click();
  await page.getByRole('textbox', { name: 'Username' }).fill('pratik');
  await page.getByRole('textbox', { name: 'Password' }).fill('Ganpati@7');
  await page.getByRole('button', { name: 'Login' }).click();
  await page.waitForLoadState('networkidle');
  
  // Navigate to Client Type Master
  await page.getByRole('link', { name: 'Masters' }).click();
  await page.getByRole('heading', { name: 'Client Management' }).click();
  await page.getByRole('button', { name: 'Client Type' }).click();
  await page.waitForLoadState('networkidle');
  
  // Test 1: Filter by Name containing "test"
  console.log('Testing Name filter with "test"...');
  
  // Open Filter
  await page.getByRole('button', { name: 'Filter' }).click();
  
  // Select "Name" from first dropdown
  await page.getByRole('combobox').filter({ hasText: 'Name' }).click();
  await page.getByRole('option', { name: 'Name' }).click();
  
  // Select "contains" from second dropdown
  await page.getByText('contains').click();
  await page.getByRole('option', { name: 'contains' }).click();
  
  // Enter "test" as filter value
  await page.getByRole('textbox', { name: 'Filter value' }).fill('test');
  
  // Close filter panel
  await page.locator('.MuiBackdrop-root').first().click({ button: 'left' }); // Specify left-click
  
  // Wait for filter to apply
  await page.waitForTimeout(2000); // Wait for the filter panel to close
  
  // Verify filtered results contain "test" in name
  const nameRows = page.locator('.MuiTableCell-root.MuiTableCell-body').filter({ hasText: /test/i });
  const rows = await nameRows.count();
  expect(rows).toBeGreaterThan(0);  // Ensure that at least one row is matching
  
  // Log the filtered results (for debugging purposes)
  for (let i = 0; i < rows; i++) {
    const cellText = await nameRows.nth(i).textContent();
    console.log(`Found: ${cellText}`);
  }
  
  // Verify specific expected results
  await expect(page.getByRole('cell', { name: 'Test 220925 - 3', exact: true })).toBeVisible();
  await expect(page.getByRole('cell', { name: 'Test 220925 - 2', exact: true })).toBeVisible();
  await expect(page.getByRole('cell', { name: 'Test 220925', exact: true })).toBeVisible();
  
  console.log('✅ Name filter working - records with "test" are visible');
  
  // Test 2: Change filter to Description containing "esc"
  console.log('Testing Description filter with "esc"...');
  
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
  await filterValueField.fill('esc');
  
  // Close filter panel
  await page.locator('.MuiBackdrop-root').first().click({ button: 'left' }); // Close filter
  
  // Wait for filter to apply
  await page.waitForTimeout(2000);
  
  // Verify filtered results contain "esc" in description
  const descRows = page.locator('.MuiTableCell-root.MuiTableCell-body').filter({ hasText: /esc/i });
  const descRowCount = await descRows.count();
  expect(descRowCount).toBeGreaterThan(0);  // Ensure that at least one row is matching
  
  // Log the filtered results (for debugging purposes)
  for (let i = 0; i < descRowCount; i++) {
    const descText = await descRows.nth(i).textContent();
    console.log(`Found: ${descText}`);
  }
  
  console.log('✅ Description filter working - records with "esc" are visible');
  
  // Verify specific expected results
  await expect(page.getByRole('cell', { name: 'desc Test 220925 - 3' })).toBeVisible();
  await expect(page.getByRole('cell', { name: 'desc Test 220925 - 2' })).toBeVisible();
  await expect(page.getByRole('cell', { name: 'desc Test 220925', exact: true })).toBeVisible();
  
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
