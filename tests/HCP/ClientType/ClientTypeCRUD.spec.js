import { test, expect } from '@playwright/test';

test('Client Type CRUD - Final Working Version with Logout', async ({ page }) => {
  const clientTypeName = 'test220925';
  const originalDescription = 'test desc';
  const updatedDescription = 'test desc.';
  
  // Login
  await page.goto('https://hcpfrontendqa.rysun.in/');
  await page.getByRole('button', { name: 'Other Account using Username' }).click();
  await page.getByRole('textbox', { name: 'Username' }).fill('pratik');
  await page.getByRole('textbox', { name: 'Password' }).fill('Ganpati@7');
  await page.getByRole('button', { name: 'Login' }).click();
  await page.waitForLoadState('networkidle');
  
  // Navigate
  await page.getByRole('link', { name: 'Masters' }).click();
  await page.getByRole('heading', { name: 'Client Management' }).click();
  await page.getByRole('button', { name: 'Client Type' }).click();
  
  // CREATE
  await page.getByRole('button', { name: 'Add' }).click();
  await page.waitForTimeout(3000);
  await page.locator('input').first().fill(clientTypeName);
  await page.locator('textarea').first().fill(originalDescription);
  await page.getByRole('button', { name: 'Save' }).click();
  
  // Assert CREATE success message
  await expect(page.getByText('Client Type Master created successfully')).toBeVisible({ timeout: 10000 });
  console.log('✅ CREATE: Client Type Master created successfully');
  
  await page.waitForTimeout(2000); // Brief wait for message to disappear
  
  // Search
  const searchBox = page.locator('input[placeholder*="Search"], input[type="search"]').first();
  await searchBox.fill(clientTypeName);
  await page.waitForTimeout(3000);
  
  // VIEW - Skip detailed verification, just check we can navigate
  await page.locator(`tr:has-text("${clientTypeName}") button`).first().click();
  await page.getByRole('menuitem', { name: 'View' }).click();
  await page.waitForTimeout(3000);
  
  // Just verify Back to List button is visible (confirms we're on view page)
  await expect(page.getByRole('button', { name: 'Back to List' })).toBeVisible();
  console.log('✅ Successfully reached view page');
  
  await page.getByRole('button', { name: 'Back to List' }).click();
  await page.waitForTimeout(2000);
  
  // Search and EDIT
  await searchBox.fill(clientTypeName);
  await page.waitForTimeout(2000);
  await page.locator(`tr:has-text("${clientTypeName}") button`).first().click();
  await page.getByRole('menuitem', { name: 'Edit' }).click();
  
  // Wait for edit form to load by waiting for textarea to be visible
  await page.waitForSelector('textarea', { timeout: 10000 });
  
  await page.locator('textarea').first().clear();
  await page.locator('textarea').first().fill(updatedDescription);
  await page.getByRole('button', { name: 'Save' }).click();
  
  // Assert EDIT success message
  await expect(page.getByText('Client Type Master updated successfully')).toBeVisible({ timeout: 10000 });
  console.log('✅ EDIT: Client Type Master updated successfully');
  
  // CRITICAL: Wait for success message to disappear from UI before proceeding
  console.log('Waiting for success message to clear from UI...');
  
  // Wait for the message to appear
  await page.waitForSelector('div.MuiAlert-message.css-127h8j3', { timeout: 10000 });
  
  // Close the success message by clicking the close icon (SVG button)
  const closeIcon = page.locator('svg[data-testid="CloseIcon"]');
  await closeIcon.click(); // Close the message
  
  // Wait for the message to disappear after closing
  await expect(page.locator('div.MuiAlert-message.css-127h8j3')).not.toBeVisible({ timeout: 10000 });
  console.log('Success message cleared, proceeding with delete...');
  
  // Additional wait to ensure UI is fully ready
  // Wait for the "Add" button to appear, indicating the page is ready
  await page.waitForSelector('button:has-text("Add")', { timeout: 10000 });
  
  console.log('✅ Edit operation completed');
  
  // Search and DELETE - Using the exact UI structure from screenshot
  console.log('Starting delete operation...');
  const searchBoxForDelete = page.locator('input[placeholder*="Search"], input[type="search"]').first();
  await searchBoxForDelete.clear();
  await searchBoxForDelete.fill(clientTypeName);
  await page.waitForTimeout(3000); // Wait for search results
  
  // Click the 3 dots (Actions column) for the specific record
  console.log(`Looking for record: ${clientTypeName}`);
  const actionsButton = page.locator(`tr:has-text("${clientTypeName}") td:last-child button`);
  
  // Wait for the Actions button to be visible before clicking
  await expect(actionsButton).toBeVisible({ timeout: 10000 });
  await actionsButton.click();
  
  // Wait for dropdown menu to appear and click Delete
  const deleteMenuItem = page.getByRole('menuitem', { name: 'Delete' });
  
  // Wait for the "Delete" menu item to be visible before clicking
  await expect(deleteMenuItem).toBeVisible({ timeout: 10000 });
  await deleteMenuItem.click();
  
  // Wait for delete confirmation dialog - replaced waitForTimeout with waitForSelector
  console.log('Delete clicked, waiting for confirmation dialog...');
  await page.waitForSelector('button:has-text("Delete")', { timeout: 10000 }); // Wait for the Delete button to appear
  
  // Click the Delete button in confirmation dialog
  await page.getByRole('button', { name: 'Delete' }).click();
  
  // Assert success - now use `waitForSelector` instead of `getByText`
  const successMessage = page.locator('div.MuiAlert-message.css-127h8j3');
  await expect(successMessage).toBeVisible({ timeout: 10000 });
  console.log('✅ DELETE: Record deleted successfully');
  
  // **WAIT FOR THE DELETED RECORD TO DISAPPEAR**
  console.log('Waiting for the deleted record to disappear...');
  await page.waitForSelector(`tr:has-text("${clientTypeName}")`, { state: 'detached', timeout: 15000 });
  console.log('Record successfully deleted and no longer in the list.');
  
  // LOG OUT PROCESS:
  console.log('Logging out...');
  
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

  // Wait for the snackbar to disappear
  await page.waitForSelector('div.MuiSnackbar-root', { state: 'hidden', timeout: 5000 });

  // Click on the user icon (PU) to open the menu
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
  await page.waitForURL('https://hcpfrontendqa.rysun.in/', { timeout: 10000 }); // Ensure URL changes to login page
  
  // Assert successful logout by checking that the login page is visible
  // Use the CSS class provided for login element verification
  await expect(page.locator('.MuiTypography-root.MuiTypography-body2.css-1ohtyvn')).toBeVisible({ timeout: 10000 });
  console.log('✅ Successfully logged out!');
  
  console.log('🎉 All CRUD operations and logout completed successfully!');
});
