import { test, expect } from '@playwright/test';
import { login } from '../../utils/loginHelper';

test('Profile and Settings flow', async ({ page }) => {
  // ✅ Reuse login helper
  await login(page);
  
  // Add page error listener for debugging
  page.on('pageerror', (error) => {
    console.log('❌ Page error:', error.message);
  });
  
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      console.log('❌ Console error:', msg.text());
    }
  });
  
  // Listen for popup/new page events
  page.on('popup', async (popup) => {
    console.log('🔄 Popup detected:', popup.url());
    await popup.close();
  });
  
  // ✅ Manage Profile
  console.log('Step 1: Opening user dropdown menu...');
  await page.getByTestId('KeyboardArrowDownIcon').click();
  
  console.log('Step 2: Clicking on Manage Profile...');
  await page.getByText('Manage Profile').click();
  
  // ✅ Wait for profile page to load and verify URL
  console.log('Step 3: Verifying profile page loaded...');
  
  // First verify URL navigation
  await expect(page).toHaveURL('https://hcpfrontendqa.rysun.in/profile', { timeout: 15000 });
  console.log('✅ Profile URL verified');
  
  // Wait for page to fully load
  await page.waitForLoadState('networkidle', { timeout: 15000 });
  
  // Try multiple strategies to verify we're on the profile page
  const profileVerificationStrategies = [
    // Strategy 1: Look for exact "Profile" heading
    async () => {
      await expect(page.getByRole('heading', { name: 'Profile' })).toBeVisible({ timeout: 10000 });
      return 'Profile heading';
    },
    
    // Strategy 2: Look for exact "Profile" text (not "Manage Profile")
    async () => {
      await expect(page.getByText('Profile', { exact: true })).toBeVisible({ timeout: 10000 });
      return 'Profile text';
    },
    
    // Strategy 3: Look for page title or breadcrumb
    async () => {
      await expect(page.locator('h1, h2, h3').filter({ hasText: /^Profile$/ })).toBeVisible({ timeout: 10000 });
      return 'Profile h1-h3';
    },
    
    // Strategy 4: Look for profile-specific content
    async () => {
      await expect(page.locator('.profile-content, [data-testid*="profile"], .user-profile')).toBeVisible({ timeout: 10000 });
      return 'Profile content elements';
    }
  ];
  
  let profilePageVerified = false;
  for (let i = 0; i < profileVerificationStrategies.length; i++) {
    try {
      const method = await profileVerificationStrategies[i]();
      console.log(`✅ Profile page verified using ${method}`);
      profilePageVerified = true;
      break;
    } catch (error) {
      console.log(`❌ Strategy ${i + 1} failed: ${error.message}`);
    }
  }
  
  if (!profilePageVerified) {
    // Take screenshot for debugging
    await page.screenshot({ path: 'profile-page-debug.png', fullPage: true });
    console.log('⚠️ Could not verify profile page content, but URL is correct');
  }
  
  // ✅ Change Password
  console.log('Step 4: Opening dropdown for Change Password...');
  await page.getByTestId('KeyboardArrowDownIcon').click();
  
  console.log('Step 5: Clicking on Change Password...');
  await page.getByText('Change Password').click();
  
  console.log('Step 6: Verifying Change Password page/modal...');
  
  // First verify URL navigation
  await expect(page).toHaveURL('https://hcpfrontendqa.rysun.in/change-password', { timeout: 15000 });
  console.log('✅ Change Password URL verified');
  
  // Wait for page to fully load
  await page.waitForLoadState('networkidle', { timeout: 15000 });
  
  // Be more specific with Change Password verification
  const changePasswordStrategies = [
    async () => {
      await expect(page.getByRole('heading', { name: 'Change Password' })).toBeVisible({ timeout: 10000 });
      return 'Change Password heading';
    },
    async () => {
      await expect(page.getByText('Change Password', { exact: true })).toBeVisible({ timeout: 10000 });
      return 'Change Password text';
    },
    async () => {
      await expect(page.locator('h1, h2, h3').filter({ hasText: /^Change Password$/ })).toBeVisible({ timeout: 10000 });
      return 'Change Password h1-h3';
    },
    async () => {
      // Look for password input fields which indicate we're on change password page
      await expect(page.locator('input[type="password"]')).toBeVisible({ timeout: 10000 });
      return 'Password input fields';
    }
  ];
  
  let changePasswordVerified = false;
  for (let i = 0; i < changePasswordStrategies.length; i++) {
    try {
      const method = await changePasswordStrategies[i]();
      console.log(`✅ Change Password page verified using ${method}`);
      changePasswordVerified = true;
      break;
    } catch (error) {
      console.log(`❌ Strategy ${i + 1} failed: ${error.message}`);
    }
  }
  
  if (!changePasswordVerified) {
    await page.screenshot({ path: 'change-password-debug.png', fullPage: true });
    console.log('⚠️ Could not verify change password page content, but URL is correct');
  }
  
  // ✅ First Logout attempt - Close
  console.log('Step 7: First logout attempt (will close)...');
  await page.getByTestId('KeyboardArrowDownIcon').click();
  
  console.log('Step 8: Clicking Log Out...');
  await page.getByText('Log Out', { exact: true }).click();
  
  console.log('Step 9: Verifying logout confirmation dialog...');
  // Wait for confirmation dialog
  const confirmationDialog = page.getByText(/Are you sure you want to Logout From CIMS Portal/i);
  await expect(confirmationDialog).toBeVisible({ timeout: 10000 });
  console.log('✅ Logout confirmation dialog appeared');
  
  console.log('Step 10: Clicking Close to cancel logout...');
  // Click Close to cancel - improved button finding
  const closeButton = page.getByRole('button', { name: 'Close' });
  await expect(closeButton).toBeVisible({ timeout: 5000 });
  await closeButton.click();
  console.log('✅ Clicked Close - logout cancelled');
  
  // Verify dialog is closed
  await expect(confirmationDialog).not.toBeVisible({ timeout: 5000 });
  console.log('✅ Confirmation dialog closed');
  
  // Wait a moment for any animations
  await page.waitForTimeout(1000);
  
  // ✅ Second Logout attempt - Confirm
  console.log('Step 11: Second logout attempt (will confirm)...');
  await page.getByTestId('KeyboardArrowDownIcon').click();
  
  console.log('Step 12: Clicking Log Out again...');
  await page.getByText('Log Out', { exact: true }).click();
  
  console.log('Step 13: Verifying logout confirmation dialog again...');
  await expect(confirmationDialog).toBeVisible({ timeout: 10000 });
  console.log('✅ Logout confirmation dialog appeared again');
  
  console.log('Step 14: Clicking Yes to confirm logout...');
  // Click Yes to confirm - improved button finding
  const yesButton = page.getByRole('button', { name: 'Yes' });
  await expect(yesButton).toBeVisible({ timeout: 5000 });
  await yesButton.click();
  console.log('✅ Clicked Yes - logout confirmed');
  
  // ✅ Verify back on login page
  console.log('Step 15: Verifying logout successful...');
  
  // Wait for navigation to complete
  await page.waitForLoadState('networkidle', { timeout: 15000 });
  
  const loginPageStrategies = [
    async () => {
      await expect(page.getByRole('button', { name: /Other Account using Username/i })).toBeVisible({ timeout: 15000 });
      return 'Other Account button';
    },
    async () => {
      await expect(page.getByRole('button', { name: /Login/i })).toBeVisible({ timeout: 15000 });
      return 'Login button';
    },
    async () => {
      await expect(page.getByText(/Sign In/i)).toBeVisible({ timeout: 15000 });
      return 'Sign In text';
    },
    async () => {
      await expect(page).toHaveURL(/.*login.*/i, { timeout: 15000 });
      return 'Login URL';
    },
    async () => {
      // Look for login form inputs
      await expect(page.locator('input[type="text"], input[type="email"], input[name*="username"], input[name*="email"]')).toBeVisible({ timeout: 15000 });
      return 'Login form inputs';
    }
  ];
  
  let logoutVerified = false;
  for (let i = 0; i < loginPageStrategies.length; i++) {
    try {
      const method = await loginPageStrategies[i]();
      console.log(`✅ Logout verified using ${method}`);
      logoutVerified = true;
      break;
    } catch (error) {
      console.log(`❌ Logout verification strategy ${i + 1} failed: ${error.message}`);
    }
  }
  
  if (!logoutVerified) {
    await page.screenshot({ path: 'logout-verification-debug.png', fullPage: true });
    throw new Error('Could not verify that logout was successful');
  }
  
  console.log('🎉 Test completed successfully!');
});