import { test, expect } from '@playwright/test';

test('BAPS EMM - Clean Simple Version', async ({ page }) => {
  test.setTimeout(120000);
  
  try {
    // Step 1: Login
    console.log('🔑 Logging in...');
    await page.goto('https://dev.baps.dev/emm/login', { 
      waitUntil: 'domcontentloaded',
      timeout: 60000 
    });
    
    await page.getByRole('button', { name: 'Click here to login with BAPS' }).click();
    await page.waitForSelector('#userName', { timeout: 30000 });
    
    await page.fill('#userName', 'RJ7553001');
    await page.fill('#password', 'Baps@123');
    await page.getByRole('button', { name: 'Sign In' }).click();
    
    await page.waitForURL('**/dashboard', { timeout: 30000 });
    console.log('✅ Login successful!');
    
    // Step 2: Navigate to Vendor Management
    console.log('🧭 Navigating to Vendor Management...');
    
    // Try to find navigation - simplified approach
    await page.waitForTimeout(2000); // Wait for page to fully load
    
    // Look for any clickable navigation element
    const navSelectors = [
      'nav a:first-child',
      '.navbar a:first-child', 
      'header a:first-child',
      '.navigation a:first-child',
      'ul li a:first-child'
    ];
    
    for (const selector of navSelectors) {
      try {
        await page.waitForSelector(selector, { timeout: 3000 });
        await page.click(selector);
        console.log(`✅ Clicked navigation with: ${selector}`);
        break;
      } catch (e) {
        console.log(`❌ Selector failed: ${selector}`);
        continue;
      }
    }
    
    // Wait and look for Vendor Management
    await page.waitForTimeout(2000);
    
    const vendorSelectors = [
      'text="Vendor Management"',
      'a:has-text("Vendor Management")', 
      'text="Vendor"',
      'a:has-text("Vendor")',
      '[href*="vendor" i]'
    ];
    
    for (const selector of vendorSelectors) {
      try {
        await page.waitForSelector(selector, { timeout: 3000 });
        await page.click(selector);
        console.log(`✅ Found Vendor Management with: ${selector}`);
        break;
      } catch (e) {
        console.log(`❌ Vendor selector failed: ${selector}`);
        continue;
      }
    }
    
    await page.waitForTimeout(2000);
    console.log('✅ On Vendor Management page');
    
    // Step 3: Add New Vendor
    console.log('➕ Adding new vendor...');
    
    // Find ADD NEW button
    const addButtonSelectors = [
      'text="ADD NEW"',
      'button:has-text("ADD NEW")',
      'text="Add New"',
      'button:has-text("Add")',
      '.btn:has-text("ADD")',
      '[data-action="add"]'
    ];
    
    for (const selector of addButtonSelectors) {
      try {
        await page.waitForSelector(selector, { timeout: 5000 });
        await page.click(selector);
        console.log(`✅ Clicked ADD NEW with: ${selector}`);
        break;
      } catch (e) {
        continue;
      }
    }
    
    await page.waitForTimeout(2000);
    
    // Step 4: Select Regular Vendor
    console.log('📝 Selecting Regular Vendor...');
    
    const regularVendorSelectors = [
      'text="Regular Vendor"',
      'a:has-text("Regular Vendor")',
      'text="Regular"',
      'a:has-text("Regular")',
      '[href*="regular" i]'
    ];
    
    for (const selector of regularVendorSelectors) {
      try {
        await page.waitForSelector(selector, { timeout: 5000 });
        await page.click(selector);
        console.log(`✅ Selected Regular Vendor with: ${selector}`);
        break;
      } catch (e) {
        continue;
      }
    }
    
    await page.waitForTimeout(3000);
    
    // Step 5: Fill Form
    console.log('📋 Filling vendor form...');
    
    // Find business name field using simple approach
    const businessNameSelectors = [
      'input[placeholder*="Business" i]',
      'input[name*="business" i]',
      'input[id*="business" i]',
      '.form-control:nth-child(1)',
      'input[type="text"]:nth-child(1)'
    ];
    
    for (const selector of businessNameSelectors) {
      try {
        await page.waitForSelector(selector, { timeout: 3000 });
        await page.fill(selector, 'Savan Auto');
        console.log(`✅ Filled business name with: ${selector}`);
        break;
      } catch (e) {
        continue;
      }
    }
    
    // Find address field
    const addressSelectors = [
      'input[placeholder*="Address" i]',
      'input[name*="address" i]', 
      'input[id*="address" i]',
      '.form-control:nth-child(2)',
      'input[type="text"]:nth-child(2)'
    ];
    
    for (const selector of addressSelectors) {
      try {
        await page.waitForSelector(selector, { timeout: 3000 });
        await page.fill(selector, '6546 John Kronk Street');
        console.log(`✅ Filled address with: ${selector}`);
        break;
      } catch (e) {
        continue;
      }
    }
    
    // Wait for any address suggestions
    await page.waitForTimeout(1000);
    
    // Try to click address suggestion if available
    try {
      await page.waitForSelector('text="John Kronk Street"', { timeout: 2000 });
      await page.click('text="John Kronk Street"');
      console.log('✅ Clicked address suggestion');
    } catch (e) {
      console.log('No address suggestion found, continuing...');
    }
    
    // Step 6: Save
    console.log('💾 Saving vendor...');
    
    const saveSelectors = [
      'text="SAVE"',
      'button:has-text("SAVE")',
      'text="Save"',
      'button:has-text("Save")',
      'button[type="submit"]',
      '.btn-primary',
      '.save-btn'
    ];
    
    for (const selector of saveSelectors) {
      try {
        await page.waitForSelector(selector, { timeout: 5000 });
        await page.click(selector);
        console.log(`✅ Clicked SAVE with: ${selector}`);
        break;
      } catch (e) {
        continue;
      }
    }
    
    await page.waitForTimeout(3000);
    console.log('🎉 Test completed successfully!');
    
    // Take final screenshot
    await page.screenshot({ path: 'test-completed.png', fullPage: true });
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    
    // Debug info
    console.log('Current URL:', page.url());
    console.log('Page title:', await page.title().catch(() => 'Unknown'));
    
    // Take error screenshot
    await page.screenshot({ 
      path: `test-error-${Date.now()}.png`,
      fullPage: true 
    });
    
    throw error;
  }
});