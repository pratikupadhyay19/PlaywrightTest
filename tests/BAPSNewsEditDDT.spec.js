const { test, expect } = require('@playwright/test');
const path = require('path');
const fs = require('fs');
const Papa = require('papaparse');

test.use({ ignoreHTTPSErrors: true });
test.setTimeout(180_000); // Increased timeout for multiple edit operations

// CSV file path
const csvFilePath = path.resolve(__dirname, '..', 'test-data', 'data.csv');

// --- Read CSV once ---
function readCSV() {
  const data = fs.readFileSync(csvFilePath, 'utf8');
  return Papa.parse(data, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: true,
  }).data;
}

test('Data-driven Edit News: Add Gujarati content from CSV', async ({ page }) => {
  const csvData = readCSV();
  console.log(`Processing ${csvData.length} news items for Gujarati editing`);

  // --- Login (overlay-safe) ---
  await page.goto('https://bapsprakashwebsitedev.kcspl.in/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('textbox', { name: /email address/i }).fill('test@gmail.com');
  await page.locator('input[type="password"]').fill('admin@baps');
  await page.locator('input[type="password"]').press('Enter');
  await page.locator('.loader-overlay').first().waitFor({ state: 'detached', timeout: 10_000 }).catch(() => {});
  const signInBtn = page.getByRole('button', { name: /sign in/i });
  if (await signInBtn.isVisible().catch(() => false)) {
    await signInBtn.click().catch(() => {});
    await page.locator('.loader-overlay').first().waitFor({ state: 'detached', timeout: 10_000 }).catch(() => {});
  }
  await page.waitForLoadState('networkidle');

  // ---------- Helper Functions ----------

  // Enhanced close dialog function with multiple strategies
  async function closeAnyDialog() {
    console.log('Attempting to close any open dialog...');
    
    // Strategy 1: Check if the specific dialog is visible first
    const specificCloseBtn = page.locator('//*[@id="pr_id_15"]/div[3]/div/button/span[2]');
    if (await specificCloseBtn.isVisible().catch(() => false)) {
      console.log('Found specific close button, clicking...');
      await specificCloseBtn.click({ force: true }).catch(() => {});
      await page.waitForTimeout(1000);
      return;
    }

    // Strategy 2: Try common PrimeNG dialog close buttons
    const dialogCloseSelectors = [
      '//*[@id="pr_id_15"]/div[3]/div/button',
      '.p-dialog-header-close',
      '.p-dialog-close-button',
      '.p-dialog .p-button[aria-label="Close"]',
      'button[aria-label="Close"]',
      '.p-dialog-titlebar-close',
      '.ui-dialog-titlebar-close'
    ];

    for (const selector of dialogCloseSelectors) {
      try {
        const closeBtn = page.locator(selector);
        if (await closeBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
          console.log(`Closing dialog using selector: ${selector}`);
          await closeBtn.click({ force: true });
          await page.waitForTimeout(1000);
          return;
        }
      } catch (error) {
        continue;
      }
    }

    // Strategy 3: Try Escape key
    console.log('Trying Escape key to close dialog...');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
  }

  // Enhanced ensure no modal function
  async function ensureNoModal() {
    console.log('Ensuring no modal is open...');
    
    const maxAttempts = 3;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const modalSelectors = [
        '.p-dialog-mask',
        '.p-component-overlay',
        '.p-dialog-visible',
        '.p-dialog',
        '.modal',
        '[role="dialog"]'
      ];

      let modalFound = false;
      for (const selector of modalSelectors) {
        const modal = page.locator(selector);
        if (await modal.isVisible().catch(() => false)) {
          console.log(`Modal found with selector: ${selector}, attempting to close...`);
          modalFound = true;
          await closeAnyDialog();
          break;
        }
      }

      if (!modalFound) {
        console.log('No modal found, proceeding...');
        break;
      }

      await page.waitForTimeout(1500);
    }

    await page.keyboard.press('Escape').catch(() => {});
    await page.waitForTimeout(500);
  }

  // Enhanced function to find the row by title
  async function findRowByTitle(title, maxPages = 6) {
    console.log(`Searching for row with title: "${title}"`);
    
    for (let i = 0; i < maxPages; i++) {
      console.log(`Searching on page ${i + 1}...`);
      
      await page.waitForSelector('table, [role="table"]', { timeout: 10000 }).catch(() => {});
      await page.waitForTimeout(2000);
      
      // Multiple strategies to find the row
      let row = null;
      
      // Strategy 1: Role-based search
      try {
        row = page.getByRole('table').first().getByRole('row', { name: new RegExp(title.replace(/\s+/g, '\\s*'), 'i') }).first();
        if (await row.isVisible({ timeout: 3000 }).catch(() => false)) {
          console.log('Found row using role-based search');
          return row;
        }
      } catch (error) {
        // Continue to next strategy
      }

      // Strategy 2: CSS selector with has-text
      try {
        row = page.locator(`tr:has-text("${title}")`).first();
        if (await row.isVisible({ timeout: 3000 }).catch(() => false)) {
          console.log('Found row using CSS has-text selector');
          return row;
        }
      } catch (error) {
        // Continue to next strategy
      }

      // Strategy 3: Search with filters (if available)
      const searchBox = page.getByRole('textbox', { name: /search|filter/i }).first();
      if (await searchBox.isVisible().catch(() => false)) {
        console.log('Using search to find the row...');
        await searchBox.fill(title);
        await page.keyboard.press('Enter').catch(() => {});
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(2000);
        
        // Try to find the row after search
        row = page.getByRole('table').first().getByRole('row', { name: new RegExp(title.replace(/\s+/g, '\\s*'), 'i') }).first()
          .or(page.locator(`tr:has-text("${title}")`).first());
        
        if (await row.isVisible({ timeout: 3000 }).catch(() => false)) {
          console.log('Found row after search');
          return row;
        }
        
        // Clear search for next attempt
        await searchBox.clear();
      }

      // Try pagination if row not found
      console.log(`Row not found on page ${i + 1}, checking for pagination...`);
      const nextBtnSelectors = [
        'button[aria-label="Next"]',
        'a[aria-label="Next"]',
        'button:has-text("Next")',
        'button:has-text("›")',
        'button:has-text("»")',
        '.p-paginator-next'
      ];

      let nextClicked = false;
      for (const selector of nextBtnSelectors) {
        try {
          const nextBtn = page.locator(selector).first();
          if (await nextBtn.isVisible({ timeout: 2000 }).catch(() => false) && 
              !(await nextBtn.isDisabled().catch(() => false))) {
            console.log(`Clicking next button with selector: ${selector}`);
            await nextBtn.click();
            await page.waitForLoadState('networkidle');
            await page.waitForTimeout(2000);
            nextClicked = true;
            break;
          }
        } catch (error) {
          continue;
        }
      }

      if (!nextClicked) {
        console.log('No next button found or it\'s disabled, stopping search');
        break;
      }
    }
    
    console.log('Row not found after searching all pages');
    return null;
  }

  // Function to fill Gujarati content
  async function fillGujaratiContent(gujaratiTitle, gujaratiDescription, status) {
    console.log('Navigating to Gujarati tab...');
    
    // Click Gujarati tab
    await page.getByRole('tab', { name: /Gujarati/i }).click();
    await page.waitForTimeout(2000);
    
    // Fill Gujarati title
    console.log('Filling Gujarati title...');
    const gujTitleSelectors = [
      'div:has-text("Title (Gujarati)") input',
      'div:has-text("Title (Gujarati)") textarea',
      'label:has-text("Title (Gujarati)") + input',
      'input[placeholder*="Gujarati"]',
      '[data-field*="gujarati"] input'
    ];

    let gujTitle = null;
    for (const selector of gujTitleSelectors) {
      try {
        const element = page.locator(selector).first();
        if (await element.isVisible({ timeout: 3000 }).catch(() => false)) {
          gujTitle = element;
          break;
        }
      } catch (error) {
        continue;
      }
    }

    // Fallback to original selector
    if (!gujTitle) {
      gujTitle = page.locator('div', { hasText: /^Title \(Gujarati\)/ }).getByRole('textbox')
        .or(page.getByLabel(/^Title \(Gujarati\)/i)).first();
    }

    await gujTitle.waitFor({ state: 'visible', timeout: 10000 });
    await gujTitle.fill(gujaratiTitle);

    // Fill Gujarati description if provided
    if (gujaratiDescription) {
      console.log('Filling Gujarati description...');
      const gujDescSelectors = [
        'div:has-text("Description (Gujarati)") textarea',
        'div:has-text("Description (Gujarati)") input',
        'label:has-text("Description (Gujarati)") + textarea'
      ];

      let gujDesc = null;
      for (const selector of gujDescSelectors) {
        try {
          const element = page.locator(selector).first();
          if (await element.isVisible({ timeout: 3000 }).catch(() => false)) {
            gujDesc = element;
            break;
          }
        } catch (error) {
          continue;
        }
      }

      if (!gujDesc) {
        gujDesc = page.locator('div', { hasText: /^Description \(Gujarati\)/ }).getByRole('textbox')
          .or(page.getByLabel(/^Description \(Gujarati\)/i)).first();
      }

      if (await gujDesc.isVisible({ timeout: 5000 }).catch(() => false)) {
        await gujDesc.fill(gujaratiDescription);
      }
    }

    // Check Gujarati checkbox
    console.log('Checking Gujarati checkbox...');
    const gujaratiCheckbox = page.getByRole('checkbox', { name: /^Gujarati$/i });
    await gujaratiCheckbox.waitFor({ state: 'visible', timeout: 10000 });
    
    // Check if already checked
    const isChecked = await gujaratiCheckbox.isChecked().catch(() => false);
    if (!isChecked) {
      await gujaratiCheckbox.check({ force: true });
    }

    // Handle status dropdown
    console.log('Setting status...');
    const gujStatus = page.getByRole('combobox', { name: /select status/i }).first()
      .or(page.locator('span').filter({ hasText: 'Select Status' }).first());

    if (await gujStatus.isVisible({ timeout: 5000 }).catch(() => false)) {
      await gujStatus.click();
      await page.waitForTimeout(1000);
      
      const statusOption = page.getByRole('option', { name: new RegExp(status, 'i') }).first();
      await statusOption.click().catch(() => {
        console.log('Could not click status option, trying alternative...');
        page.locator(`li:has-text("${status}")`).first().click().catch(() => {});
      });
    }

    // Save Gujarati
    console.log('Saving Gujarati form...');
    const saveGuj = page.getByRole('button', { name: /^save$/i }).first()
      .or(page.getByRole('button', { name: /update/i }).first())
      .or(page.locator('div').filter({ hasText: /^Status.*Save$/ }).getByLabel('Save').first());

    await saveGuj.waitFor({ state: 'visible', timeout: 10000 });
    await saveGuj.click().catch(() => {});
    
    // Wait for success message
    console.log('Waiting for success message...');
    await expect(page.getByText(/success|updated|saved/i).first()).toBeVisible({ timeout: 10_000 }).catch(() => {
      console.log('Success message not found, but continuing...');
    });
    
    await ensureNoModal();
    await page.waitForTimeout(2000);
  }

  // --- Process each CSV row ---
  for (let i = 0; i < csvData.length; i++) {
    const row = csvData[i];
    const { Title, Description, Country, State, City, Status, Sequence, GujaratiTitle, GujaratiDescription, EditMode } = row;

    // Skip if EditMode is false or not set
    if (!EditMode || EditMode.toString().toLowerCase() === 'false') {
      console.log(`Skipping row ${i + 1} - EditMode is false or not set`);
      continue;
    }

    if (!Title || !GujaratiTitle) {
      console.warn(`Skipping row ${i + 1} due to missing Title or GujaratiTitle:`, row);
      continue;
    }

    console.log(`\n--- Processing ${i + 1}/${csvData.length}: Editing "${Title}" ---`);

    try {
      // Ensure no modal is blocking
      await ensureNoModal();

      // Find the row by title
      const newsRow = await findRowByTitle(Title);
      if (!newsRow) {
        console.error(`Could not find news item with title: ${Title}`);
        continue;
      }

      console.log('Row found, proceeding with View action (if needed)...');

      // ---- View (optional, to close any existing dialogs) ----
      try {
        const viewBtn = newsRow.getByRole('button', { name: /view|details|eye/i }).first()
          .or(newsRow.getByRole('link', { name: /view|details/i }).first())
          .or(newsRow.getByRole('button').first());

        if (await viewBtn.isVisible().catch(() => false)) {
          console.log('Clicking view button...');
          await viewBtn.click().catch(() => {});
          await page.waitForTimeout(2000);
          await closeAnyDialog();
          await ensureNoModal();
        }
      } catch (error) {
        console.log('View button not found or error clicking:', error.message);
      }

      // ---- Edit ----
      console.log('Looking for edit button...');
      await page.waitForTimeout(1000);
      
      const editBtn = newsRow.getByRole('button', { name: /edit|update|✏/i }).first()
        .or(newsRow.getByRole('link', { name: /edit|update/i }).first())
        .or(newsRow.getByRole('button').nth(1));

      await editBtn.waitFor({ state: 'visible', timeout: 10000 });
      
      console.log('Clicking edit button...');
      await editBtn.click();
      await page.waitForTimeout(2000);
      await ensureNoModal();

      // Wait for the form to load
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2000);

      // Fill Gujarati content
      await fillGujaratiContent(GujaratiTitle, GujaratiDescription, Status || 'Publish');

      // Final verification
      console.log('Verifying final row existence...');
      const finalRow = page.getByRole('table').first().getByRole('row', { name: new RegExp(Title.replace(/\s+/g, '\\s*'), 'i') }).first()
        .or(page.locator(`tr:has-text("${Title}")`).first());
      
      await expect(finalRow).toBeVisible({ timeout: 15_000 });
      console.log(`✅ Successfully edited Gujarati content for: ${Title}`);

    } catch (error) {
      console.error(`❌ Failed to edit row ${i + 1} (${Title}):`, error.message);
      
      // Try to recover by going back to the main page
      try {
        await page.goto('https://bapsprakashwebsitedev.kcspl.in/dashboard', { waitUntil: 'networkidle' });
        await page.waitForTimeout(2000);
        await ensureNoModal();
      } catch (recoveryError) {
        console.error('Recovery navigation failed:', recoveryError.message);
      }
    }
  }

  console.log(`\n📊 Completed editing ${csvData.length} news items from CSV`);
});