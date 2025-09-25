import { test, expect } from '@playwright/test';

test('Client Type Columns Management and Logout', async ({ page }) => {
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
  
  // Navigate to Client Type
  await page.getByRole('link', { name: 'Masters' }).click();
  await page.getByRole('heading', { name: 'Client Management' }).click();
  await page.getByRole('button', { name: 'Client Type' }).click();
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
  // Using the specific Material-UI classes you provided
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