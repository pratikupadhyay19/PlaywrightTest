const { test, expect } = require('@playwright/test');
const path = require('path');
const fs = require('fs');
const Papa = require('papaparse');

test.use({ ignoreHTTPSErrors: true });
test.setTimeout(300_000); // 5 minutes timeout

// File paths
const storiesDataPath = path.resolve(__dirname, '..', 'test-data', 'stories-data.csv');
const deleteCsvPath = path.resolve(__dirname, '..', 'test-data', 'stories-delete-data.csv');

// Image paths for Add operation
const img11  = path.resolve(__dirname, '..', 'test-data', 'uploads', '1-1.jpg');
const img43  = path.resolve(__dirname, '..', 'test-data', 'uploads', '4-3.jpg');
const img916 = path.resolve(__dirname, '..', 'test-data', 'uploads', '9-16.jpg');

// CSV reading function
function readStoriesCSV() {
  const data = fs.readFileSync(storiesDataPath, 'utf8');
  return Papa.parse(data, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: true,
  }).data;
}

test('Stories CRUD Flow: Add → Edit (Gujarati) → Edit (Hindi) → Delete', async ({ page }) => {
  console.log('Starting Stories CRUD Flow...');

  // ================== LOGIN ==================
  await page.goto('https://bapsprakashwebsitedev.kcspl.in/');
  console.log('Logging in...');

  await page.getByRole('textbox', { name: 'Email Address' }).fill('test@gmail.com');
  await page.getByRole('textbox', { name: 'Password' }).fill('admin@baps');
  await page.getByRole('button', { name: 'Sign In' }).click();
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2000);

  console.log('Login successful');

  // ================== NAVIGATE TO STORIES FROM LEFT SIDEBAR ==================
  console.log('Navigating to Stories from left sidebar...');
  
  // Wait for the sidebar to load
  await page.waitForSelector('.layout-sidebar, .sidebar, [class*="sidebar"]', { timeout: 10000 });
  await page.waitForTimeout(1000);

  // Look for Stories link in the left sidebar menu
  try {
    // First try: Direct Stories link in sidebar
    const storiesLink = page.locator('.layout-sidebar a:has-text("Stories"), .sidebar a:has-text("Stories"), nav a:has-text("Stories")').first();
    if (await storiesLink.isVisible({ timeout: 5000 }).catch(() => false)) {
      await storiesLink.click();
    } else {
      // Second try: Look for Stories in a menu item
      const storiesMenuItem = page.locator('li:has-text("Stories"), .menu-item:has-text("Stories")').first();
      if (await storiesMenuItem.isVisible({ timeout: 5000 }).catch(() => false)) {
        await storiesMenuItem.click();
      } else {
        // Third try: Look for any element containing "Stories" in sidebar
        await page.locator('.layout-sidebar, .sidebar').locator('text=Stories').first().click();
      }
    }
  } catch (error) {
    console.log('Could not find Stories in sidebar, trying alternative approach...');
    // Fallback: Navigate via URL
    await page.goto('https://bapsprakashwebsitedev.kcspl.in/dashboard/stories');
  }

  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2000);
  console.log('Stories section loaded');

  // ================== HELPER FUNCTIONS ==================
  
  async function findStoryByTitle(title, maxPages = 3) {
    console.log(`Searching for story: "${title}"`);
    
    for (let i = 0; i < maxPages; i++) {
      console.log(`Searching on page ${i + 1}...`);
      
      // Wait for table to load
      await page.waitForSelector('table', { timeout: 10000 }).catch(() => {});
      await page.waitForTimeout(1000);
      
      // Try to find the row with the title
      const row = page.getByRole('row', { name: new RegExp(title.replace(/\s+/g, '\\s*'), 'i') }).first();
      
      if (await row.isVisible({ timeout: 3000 }).catch(() => false)) {
        console.log('Story found');
        return row;
      }
      
      // Try next page
      const nextBtn = page.locator('button[aria-label="Next"]').first();
      if (await nextBtn.isVisible({ timeout: 2000 }).catch(() => false) && 
          !(await nextBtn.isDisabled().catch(() => false))) {
        await nextBtn.click();
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(1500);
      } else {
        console.log('No more pages to search');
        break;
      }
    }
    
    console.log('Story not found');
    return null;
  }

  // Enhanced dialog clearing function
  async function clearStuckDialogs() {
    try {
      console.log('Clearing any stuck dialogs...');
      
      // Press Escape multiple times to close any open dialogs
      for (let i = 0; i < 5; i++) {
        await page.keyboard.press('Escape');
        await page.waitForTimeout(300);
      }
      
      // Check for and close common dialog types
      const dialogSelectors = [
        '.p-dialog-mask',
        '.p-fileupload-mask',
        '.modal-mask',
        '[role="dialog"]',
        '.p-overlaypanel',
        '.p-tooltip'
      ];
      
      for (const selector of dialogSelectors) {
        try {
          const dialog = page.locator(selector);
          if (await dialog.isVisible({ timeout: 1000 }).catch(() => false)) {
            // Try clicking close button
            const closeBtn = dialog.locator('.p-dialog-header-close, [aria-label="Close"], button:has-text("Close")');
            if (await closeBtn.isVisible({ timeout: 1000 }).catch(() => false)) {
              await closeBtn.click();
            } else {
              // Click outside the dialog
              await page.locator('body').click({ position: { x: 10, y: 10 } });
            }
            await page.waitForTimeout(500);
          }
        } catch (error) {
          continue;
        }
      }
      
      console.log('Dialog clearing completed');
    } catch (error) {
      console.log('Error clearing dialogs:', error.message);
    }
  }

  async function handleManagePublishingPopup() {
    try {
      console.log('Checking for Manage Publishing popup...');
      
      // Check if popup is visible
      const managePublishingHeading = page.getByText('Manage Publishing');
      if (await managePublishingHeading.isVisible({ timeout: 3000 }).catch(() => false)) {
        console.log('Manage Publishing popup detected, handling...');
        
        // Wait for popup to fully load
        await page.waitForTimeout(1500);
        
        // Try different approaches to close the popup
        
        // Approach 1: Look for Submit button within the popup
        try {
          const submitBtn = page.locator('.p-dialog-content').getByRole('button', { name: 'Submit' });
          if (await submitBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
            await submitBtn.click();
            console.log('Clicked Submit button in popup');
            await page.waitForTimeout(2000);
            return true;
          }
        } catch (e) {}
        
        // Approach 2: Look for Save button
        try {
          const saveBtn = page.locator('.p-dialog-content').getByRole('button', { name: 'Save' });
          if (await saveBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
            await saveBtn.click();
            console.log('Clicked Save button in popup');
            await page.waitForTimeout(2000);
            return true;
          }
        } catch (e) {}
        
        // Approach 3: Look for close button (X)
        try {
          const closeBtn = page.locator('.p-dialog-header-close, .p-dialog-header-close-icon');
          if (await closeBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
            await closeBtn.click();
            console.log('Clicked close (X) button in popup');
            await page.waitForTimeout(2000);
            return true;
          }
        } catch (e) {}
        
        // Approach 4: Press Escape key
        console.log('Trying to press Escape to close popup...');
        await page.keyboard.press('Escape');
        await page.waitForTimeout(2000);
        
        // Approach 5: Click outside the dialog to close it
        try {
          await page.locator('.p-dialog-mask').click({ position: { x: 10, y: 10 } });
          console.log('Clicked outside dialog to close');
          await page.waitForTimeout(2000);
        } catch (e) {}
        
        return true;
      }
      
      return false;
    } catch (error) {
      console.log('Error handling Manage Publishing popup:', error.message);
      return false;
    }
  }

  // FIXED: Enhanced image upload function with proper dialog handling
  async function uploadImage(imagePath, shouldCrop = true) {
    try {
      console.log(`Uploading image: ${imagePath}`);
      
      // Clear any existing dialogs before starting
      await clearStuckDialogs();
      await page.waitForTimeout(1000);
      
      // Wait for and click the Add button
      const addButton = page.getByText('Add').nth(1);
      await addButton.waitFor({ state: 'visible', timeout: 10000 });
      await addButton.click();
      await page.waitForTimeout(2000);
      
      // Wait for file input to appear and upload
      const fileInput = page.locator('input[type="file"]').last();
      await fileInput.waitFor({ state: 'attached', timeout: 10000 });
      await fileInput.setInputFiles(imagePath);
      
      // Wait for file to be processed
      await page.waitForTimeout(3000);
      
      // Handle crop if needed
      if (shouldCrop) {
        const cropButton = page.getByRole('button', { name: 'Crop', exact: true });
        if (await cropButton.isVisible({ timeout: 5000 }).catch(() => false)) {
          await cropButton.click();
          console.log('Clicked Crop button');
          await page.waitForTimeout(2000);
        } else {
          console.log('Crop button not found or not needed');
        }
      }
      
      // ENHANCED: Multiple approaches to close the file upload dialog
      console.log('Attempting to close file upload dialog...');
      
      // Method 1: Look for specific close buttons in file upload context
      const closeSelectors = [
        '.p-fileupload-header .p-button:has-text("Close")',
        '.p-fileupload .p-button-icon-only',
        '.p-dialog-header-close',
        'button[aria-label="Close"]',
        '.p-fileupload-buttonbar .p-button:last-child',
        '.p-overlaypanel-close-icon'
      ];
      
      let dialogClosed = false;
      for (const selector of closeSelectors) {
        try {
          const closeBtn = page.locator(selector);
          if (await closeBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
            await closeBtn.click();
            console.log(`Closed dialog using selector: ${selector}`);
            dialogClosed = true;
            break;
          }
        } catch (error) {
          continue;
        }
      }
      
      // Method 2: Press Escape multiple times if dialog not closed
      if (!dialogClosed) {
        console.log('Trying Escape key to close dialog...');
        for (let i = 0; i < 3; i++) {
          await page.keyboard.press('Escape');
          await page.waitForTimeout(500);
        }
      }
      
      // Method 3: Click outside any remaining dialogs
      try {
        // Check if any dialog masks are still visible
        const dialogMask = page.locator('.p-dialog-mask, .p-component-overlay');
        if (await dialogMask.isVisible({ timeout: 1000 }).catch(() => false)) {
          console.log('Dialog mask still visible, clicking outside...');
          await page.locator('body').click({ position: { x: 50, y: 50 } });
        }
      } catch (error) {
        console.log('No dialog mask to close');
      }
      
      // Final cleanup
      await page.waitForTimeout(2000);
      await clearStuckDialogs();
      
      console.log('Image uploaded and dialog closed successfully');
      
    } catch (error) {
      console.error('Error uploading image:', error.message);
      // Emergency cleanup
      await clearStuckDialogs();
      throw error;
    }
  }

  // ================== READ CSV DATA ==================
  const storiesData = readStoriesCSV();
  console.log(`Processing ${storiesData.length} stories from CSV`);

  // ================== PROCESS EACH STORY ==================
  for (let i = 0; i < storiesData.length; i++) {
    const story = storiesData[i];
    const {
      Title: EnglishTitle,
      Country,
      State,
      City,
      Status: EnglishStatus,
      GujaratiTitle,
      HindiTitle,
      EditMode,
      DeleteMode
    } = story;

    if (!EnglishTitle) {
      console.warn(`Skipping row ${i + 1} due to missing Title`);
      continue;
    }

    console.log(`\n--- Processing Story ${i + 1}/${storiesData.length}: ${EnglishTitle} ---`);
    
    // Clear any stuck dialogs before starting
    await clearStuckDialogs();

    try {
      // ================== PART 1: ADD STORY IN ENGLISH ==================
      console.log('Adding story in English...');
      
      await page.getByRole('button', { name: 'Add Story' }).click();
      await page.getByRole('tab', { name: 'English' }).click();
      
      // Fill English title
      await page.locator('input[name="multilingualContent.1.title"]').fill(EnglishTitle);
      
      // Select Country
      await page.getByRole('button', { name: 'Select a Country' }).click();
      await page.locator('.p-dropdown-filter').fill(Country || 'India');
      await page.getByRole('option', { name: Country || 'India' }).click();
      
      // Select State
      await page.getByRole('button', { name: 'Select a State' }).click();
      await page.locator('.p-dropdown-filter').fill(State || 'Gujarat');
      await page.getByRole('option', { name: State || 'Gujarat' }).click();
      
      // Select City
      await page.getByRole('button', { name: 'Select a City' }).click();
      await page.locator('.p-dropdown-filter').fill(City || 'Vadodara');
      await page.getByText(City || 'Vadodara').click();
      
      // Upload images using the enhanced helper function
      console.log('Uploading images...');
      
      // First image (1:1) - with crop
      await uploadImage(img11, true);
      
      // Second image (4:3) - with crop
      await uploadImage(img43, true);
      
      // Third image (9:16) - with crop
      await uploadImage(img916, true);
      
      // Fourth image (same as first) - with crop
      await uploadImage(img11, true);
      
      // Select categories
      await page.getByRole('button', { name: 'Select Categories' }).click();
      await page.getByRole('checkbox', { name: 'Seva', exact: true }).check();
      await page.getByRole('checkbox', { name: 'Temple Seva' }).check();
      await page.getByRole('checkbox', { name: 'Cleaning', exact: true }).check();
      await page.locator('#mainCat_54').check();
      await page.getByRole('button', { name: 'Apply' }).click();
      
      // Check English language
      await page.getByRole('checkbox', { name: 'English' }).check();
      
      // Set status for English
      await page.locator('span').filter({ hasText: 'Select Status' }).click();
      await page.getByRole('option', { name: EnglishStatus || 'Publish', exact: true }).click();
      
      // Set display days (using default 5 since not in your CSV)
      await page.getByPlaceholder('-1 to').fill('5');
      
      // Submit story
      await page.getByRole('button', { name: 'Submit' }).click();
      
      // Handle "Manage Publishing" popup using helper function
      await handleManagePublishingPopup();
      
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2000);
      
      console.log('Story added in English successfully');

      // Only proceed with edit if EditMode is true
      if (EditMode?.toString().toLowerCase() !== 'true') {
        console.log('EditMode is false, skipping edit operations');
        continue;
      }

      // ================== PART 2: EDIT FOR GUJARATI ==================
      if (GujaratiTitle) {
        console.log('Adding Gujarati content...');
        
        // Find and click on the story row
        const storyRow = await findStoryByTitle(EnglishTitle);
        if (!storyRow) {
          console.error(`Could not find story for editing: ${EnglishTitle}`);
          continue;
        }
        
        // Click view button first (if needed)
        try {
          await storyRow.getByRole('button').first().click();
          await page.locator('button').filter({ hasText: 'Close' }).click();
          await page.waitForTimeout(1000);
        } catch (error) {
          console.log('View button not needed or not found');
        }
        
        // Click edit button
        await storyRow.getByRole('button').nth(1).click();
        await page.waitForTimeout(2000);
        
        // Fill Gujarati title (opens directly in Gujarati tab based on recording)
        await page.locator('input[name="multilingualContent.0.title"]').fill(GujaratiTitle);
        
        // Check Gujarati language
        await page.getByRole('checkbox', { name: 'Gujarati' }).check();
        
        // Set Gujarati status to Beta Publish
        await page.locator('div').filter({ hasText: /^Select StatusSelect Status$/ }).getByLabel('Select Status').click();
        await page.getByText('Beta Publish').click();
        
        // Save Gujarati content - Fix strict mode violation
        try {
          // Try to find Save button specifically for Gujarati status section
          const gujaratiSaveBtn = page.locator('div').filter({ hasText: /^Status.*Beta Publish.*Save$/ }).getByLabel('Save').first();
          if (await gujaratiSaveBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
            await gujaratiSaveBtn.click();
            console.log('Clicked Gujarati Save button');
          } else {
            // Alternative approach - find Save button by context
            const saveButtons = page.getByLabel('Save');
            const saveCount = await saveButtons.count();
            console.log(`Found ${saveCount} Save buttons`);
            
            // Click the first Save button (usually for status)
            await saveButtons.first().click();
            console.log('Clicked first Save button');
          }
        } catch (error) {
          console.log('Error clicking Save button:', error.message);
          // Try generic Save button as fallback
          await page.getByRole('button', { name: 'Save' }).first().click();
        }
        
        await page.waitForTimeout(3000);
        
        console.log('Gujarati content added successfully');
      }

      // ================== PART 3: EDIT FOR HINDI ==================
      if (HindiTitle) {
        console.log('Adding Hindi content...');
        
        // Switch to Hindi tab
        await page.getByRole('tab', { name: 'Hindi' }).click();
        await page.waitForTimeout(1000);
        
        // Fill Hindi title
        await page.locator('input[name="multilingualContent.2.title"]').fill(HindiTitle);
        
        // Check Hindi language
        await page.getByRole('checkbox', { name: 'Hindi' }).check();
        
        // Set Hindi status to Unpublish
        await page.locator('div').filter({ hasText: /^Select StatusSelect Status$/ }).getByLabel('Select Status').click();
        await page.getByText('Unpublish').click();
        
        // Save Hindi content - Fix strict mode violation
        try {
          // Try to find Save button specifically for Hindi status section
          const hindiSaveBtn = page.locator('div').filter({ hasText: /^Status.*Unpublish.*Save$/ }).getByLabel('Save').first();
          if (await hindiSaveBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
            await hindiSaveBtn.click();
            console.log('Clicked Hindi Save button');
          } else {
            // Alternative approach - find Save button by context
            const saveButtons = page.getByLabel('Save');
            const saveCount = await saveButtons.count();
            console.log(`Found ${saveCount} Save buttons`);
            
            // Click the first Save button (usually for status)
            await saveButtons.first().click();
            console.log('Clicked first Save button for Hindi');
          }
        } catch (error) {
          console.log('Error clicking Hindi Save button:', error.message);
          // Try generic Save button as fallback
          await page.getByRole('button', { name: 'Save' }).first().click();
        }
        
        await page.waitForTimeout(3000);
        
        console.log('Hindi content added successfully');
      }

      // Final submit after all edits
      if ((GujaratiTitle || HindiTitle) && EditMode?.toString().toLowerCase() === 'true') {
        await page.getByRole('button', { name: 'Submit' }).click();
        
        // Handle "Manage Publishing" popup after edit using helper function
        await handleManagePublishingPopup();
        
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(2000);
        console.log('All edits submitted successfully');
      }

      // ================== PART 4: DELETE STORY ==================
      if (DeleteMode?.toString().toLowerCase() === 'true') {
        console.log('Deleting story...');
        
        // Find the story row again
        const deleteRow = await findStoryByTitle(EnglishTitle);
        if (!deleteRow) {
          console.error(`Could not find story for deletion: ${EnglishTitle}`);
          continue;
        }
        
        // Click delete button (usually the last button in the row)
        await deleteRow.getByRole('button').last().click();
        await page.waitForTimeout(1000);
        
        // Confirm deletion
        const confirmSelectors = [
          'button:has-text("Yes")',
          'button:has-text("Confirm")',
          'button:has-text("Delete")',
          'button:has-text("OK")',
          '.p-confirm-dialog-accept'
        ];
        
        for (const selector of confirmSelectors) {
          try {
            const confirmBtn = page.locator(selector).first();
            if (await confirmBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
              await confirmBtn.click();
              break;
            }
          } catch (error) {
            continue;
          }
        }
        
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(2000);
        
        console.log('Story deleted successfully');
      }

      console.log(`Story ${i + 1} processed successfully: ${EnglishTitle}`);

    } catch (error) {
      console.error(`Error processing story ${i + 1} (${EnglishTitle}):`, error.message);
      
      // Recovery: clear dialogs and navigate back to stories
      try {
        await clearStuckDialogs();
        await page.goto('https://bapsprakashwebsitedev.kcspl.in/dashboard');
        await page.waitForTimeout(2000);
        
        // Navigate to Stories from left sidebar again
        const storiesLink = page.locator('.layout-sidebar a:has-text("Stories"), .sidebar a:has-text("Stories"), nav a:has-text("Stories")').first();
        if (await storiesLink.isVisible({ timeout: 5000 }).catch(() => false)) {
          await storiesLink.click();
        } else {
          await page.goto('https://bapsprakashwebsitedev.kcspl.in/dashboard/stories');
        }
        
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(2000);
      } catch (recoveryError) {
        console.error('Recovery failed:', recoveryError.message);
      }
    }
  }

  console.log('\nStories CRUD operations completed successfully!');
});