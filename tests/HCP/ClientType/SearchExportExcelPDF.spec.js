import { test, expect } from '@playwright/test';

test('Client Type Export Functionality Test', async ({ page }) => {
  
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
  
  // Wait for the Client Type label to appear and click to clear the download popup
  await page.getByRole('heading', { name: 'Client Type Master' }).click();
  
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
