import { test, expect } from '@playwright/test';

test('Address Type Master CRUD Operations', async ({ page }) => {
  const addressTypeName = 'test220925';
  const originalDescription = 'test desc';
  const updatedDescription = 'test desc.';

  // Step 1: Login
  await page.goto('https://hcpfrontendqa.rysun.in/');
  await page.getByRole('button', { name: 'Other Account using Username' }).click();
  await page.getByRole('textbox', { name: 'Username' }).fill('pratik');
  await page.getByRole('textbox', { name: 'Password' }).fill('Ganpati@7');
  await page.getByRole('button', { name: 'Login' }).click();
  await page.waitForLoadState('networkidle');

  // Step 2: Navigate to Address Type Master
  await page.getByRole('link', { name: 'Masters' }).click();
  await page.getByRole('heading', { name: 'Client Management' }).click();
  await page.getByRole('button', { name: 'Address Type' }).click();
  await page.waitForLoadState('networkidle');

  // Step 3: CREATE - Add new address type record
  console.log('Creating new address type...');
  await page.getByRole('button', { name: 'Add' }).click();
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000);

  // Fill Address Type Name
  try {
    await page.getByRole('textbox', { name: 'Address Type Name' }).fill(addressTypeName);
  } catch (error) {
    await page.locator('input').first().fill(addressTypeName);
  }

  // Fill Description
  try {
    await page.getByRole('textbox', { name: 'Description' }).fill(originalDescription);
  } catch (error) {
    await page.locator('textarea').first().fill(originalDescription);
  }

  // Save the record
  await page.getByRole('button', { name: 'Save' }).click();

  // Assert CREATE success message
  await expect(page.getByText('Address Type Master created successfully')).toBeVisible({ timeout: 10000 });
  console.log('✅ CREATE: Address Type Master created successfully');

  await page.waitForTimeout(2000); // Brief wait for message to disappear

  // Step 4: Search for the created record
  const searchBox = page.locator('input[placeholder*="Search"], input[type="search"]').first();
  await searchBox.fill(addressTypeName);
  await page.waitForTimeout(3000);

  // Step 5: VIEW - Click action menu and view
  console.log('Viewing address type record...');
  await page.locator(`tr:has-text("${addressTypeName}") button`).first().click();
  await page.getByRole('menuitem', { name: 'View' }).click();
  await page.waitForTimeout(3000);

  // Verify we're on view page by checking for Back to List button
  await expect(page.getByRole('button', { name: 'Back to List' })).toBeVisible();
  console.log('✅ Successfully reached view page');

  await page.getByRole('button', { name: 'Back to List' }).click();
  await page.waitForTimeout(2000);

  // Step 6: Search and EDIT
  console.log('Editing address type record...');
  await searchBox.fill(addressTypeName);
  await page.waitForTimeout(2000);
  await page.locator(`tr:has-text("${addressTypeName}") button`).first().click();
  await page.getByRole('menuitem', { name: 'Edit' }).click();

  // Wait for edit form to load
  await page.waitForSelector('textarea, input[name*="description"]', { timeout: 10000 });

  // Update description
  const descField = page.locator('textarea').first();
  await descField.clear();
  await descField.fill(updatedDescription);

  // Save changes
  await page.getByRole('button', { name: 'Save' }).click();

  // Assert EDIT success message
  await expect(page.getByText('Address Type Master updated successfully')).toBeVisible({ timeout: 10000 });
  console.log('✅ EDIT: Address Type Master updated successfully');

  // Wait for success message to disappear
  console.log('Waiting for success message to clear from UI...');
  
  // Close the success message using the close icon
  const closeIcon = page.locator('.MuiSvgIcon-root.MuiSvgIcon-fontSizeSmall.css-vh810p');
  await closeIcon.click();

  // Wait for the success message to disappear
  await expect(page.getByText('Address Type Master updated successfully')).not.toBeVisible({ timeout: 15000 });
  console.log('Success message cleared, proceeding with delete...');

  // Step 7: Search and DELETE
  console.log('Starting delete operation...');
  const searchBoxForDelete = page.locator('input[placeholder*="Search"], input[type="search"]').first();
  await searchBoxForDelete.clear();
  await searchBoxForDelete.fill(addressTypeName);
  await page.waitForTimeout(3000);

  // Click the action button for delete
  await page.locator(`tr:has-text("${addressTypeName}") td:last-child button`).click();

  // Wait for dropdown menu and click Delete
  await page.waitForTimeout(1000);
  console.log('Action menu opened, clicking Delete...');

  // Click Delete menu item
  await page.getByRole('menuitem', { name: 'Delete' }).click();

  // Wait for delete confirmation dialog
  console.log('Delete clicked, waiting for confirmation dialog...');
  //await page.waitForTimeout(2000);
  await page.waitForSelector('button:has-text("Delete")', { timeout: 10000 }); // Wait for the Delete button to appear

  // Confirm deletion
  await page.getByRole('button', { name: 'Delete' }).click();

  // Assert DELETE success message
  await expect(page.getByText('Record deleted successfully')).toBeVisible();
  console.log('✅ DELETE: Record deleted successfully');
  
  // **WAIT FOR THE DELETED RECORD TO DISAPPEAR**
  console.log('Waiting for the deleted record to disappear...');
  await page.waitForSelector(`tr:has-text("${addressTypeName}")`, { state: 'detached', timeout: 15000 });
  console.log('Record successfully deleted and no longer in the list.');

  // Step 8: Logout
  console.log('Starting logout process...');

// **Wait for any active Snackbar or Alert to disappear before interacting with UI**
  const snackbar = page.locator('div.MuiSnackbar-root');
  
  // Check if snackbar is visible and close it
  if (await snackbar.isVisible()) {
    // Click the close button on the snackbar if it exists
    const closeSnackbarButton = page.locator('div.MuiSnackbar-root svg[data-testid="CloseIcon"]');
    if (await closeSnackbarButton.isVisible()) {
      await closeSnackbarButton.click();
    }
  }

  // Click on user profile button (PU)
  await page.getByRole('button', { name: 'PU' }).click();

  // Wait for "Log Out" menu item to be stable and visible before clicking
  const logoutMenuItem = page.getByRole('menuitem', { name: 'Log Out', exact: true });

  // Ensure the "Log Out" menu item is visible and interactable
  await expect(logoutMenuItem).toBeVisible({ timeout: 10000 });
  await expect(logoutMenuItem).toBeEnabled({ timeout: 10000 });  // Ensure it's enabled before clicking
  
  // Click the "Log Out" menu item
  await logoutMenuItem.click();
  
  // Wait for the logout confirmation dialog (if any) and click "Logout"
  await page.getByRole('heading', { name: 'Confirm Logout' }).click();
  await page.getByRole('button', { name: 'Logout' }).click();
  
  // **Wait for the page to navigate to the login page**
  await page.waitForURL('https://hcpfrontendqa.rysun.in/', { timeout: 50000 }); // Ensure URL changes to login page
  
  // Assert successful logout by checking that the login page is visible
  // Use the CSS class provided for login element verification
  await expect(page.locator('.MuiTypography-root.MuiTypography-body2.css-1ohtyvn')).toBeVisible({ timeout: 10000 });
  console.log('✅ Successfully logged out!');
  
  console.log('🎉 All CRUD operations and logout completed successfully!');
});
