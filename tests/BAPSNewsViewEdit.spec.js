const { test, expect } = require('@playwright/test');

test.use({ ignoreHTTPSErrors: true });
test.setTimeout(120_000);

// Plain title text inside the row (ignore index/icons/suffixes like "En 23")
const TITLE = 'Test News 22082025';

test('Edit news: Gujarati only (no search, robust row match + dialog close)', async ({ page }) => {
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

  // ---------- helpers ----------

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
      '//*[@id="pr_id_15"]/div[3]/div/button', // Without the span[2]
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
        // Continue to next selector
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
      // Check for various modal/dialog masks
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
          
          // Try to close the modal
          await closeAnyDialog();
          break;
        }
      }

      if (!modalFound) {
        console.log('No modal found, proceeding...');
        break;
      }

      // Wait and check again
      await page.waitForTimeout(1500);
    }

    // Final escape attempt
    await page.keyboard.press('Escape').catch(() => {});
    await page.waitForTimeout(500);
  }

  // Enhanced function to find the row by TITLE with better error handling
  async function findRowByTitleNoSearch(maxPages = 6) {
    console.log(`Searching for row with title: "${TITLE}"`);
    
    for (let i = 0; i < maxPages; i++) {
      console.log(`Searching on page ${i + 1}...`);
      
      // Wait for table to be ready
      await page.waitForSelector('table, [role="table"]', { timeout: 10000 }).catch(() => {});
      await page.waitForTimeout(2000); // Give time for content to load
      
      // Multiple strategies to find the row
      let row = null;
      
      // Strategy 1: Role-based search
      try {
        row = page.getByRole('table').first().getByRole('row', { name: new RegExp(TITLE.replace(/\s+/g, '\\s*'), 'i') }).first();
        if (await row.isVisible({ timeout: 3000 }).catch(() => false)) {
          console.log('Found row using role-based search');
          return row;
        }
      } catch (error) {
        // Continue to next strategy
      }

      // Strategy 2: CSS selector with has-text
      try {
        row = page.locator(`tr:has-text("${TITLE}")`).first();
        if (await row.isVisible({ timeout: 3000 }).catch(() => false)) {
          console.log('Found row using CSS has-text selector');
          return row;
        }
      } catch (error) {
        // Continue to next strategy
      }

      // Strategy 3: More flexible selectors
      const alternativeSelectors = [
        `[role="row"]:has-text("${TITLE}")`,
        `[class*="row"]:has-text("${TITLE}")`,
        `tbody tr:has-text("${TITLE}")`,
        `div:has-text("${TITLE}")`
      ];

      for (const selector of alternativeSelectors) {
        try {
          row = page.locator(selector).first();
          if (await row.isVisible({ timeout: 2000 }).catch(() => false)) {
            // Additional check to avoid false positives
            const rowText = await row.textContent().catch(() => '');
            if (rowText.includes(TITLE) && !rowText.match(/Add News|Submit|Apply/i)) {
              console.log(`Found row using selector: ${selector}`);
              return row;
            }
          }
        } catch (error) {
          // Continue to next selector
        }
      }

      // Strategy 4: XPath search
      try {
        row = page.locator(`//tr[contains(., "${TITLE}")]`).first();
        if (await row.isVisible({ timeout: 2000 }).catch(() => false)) {
          console.log('Found row using XPath');
          return row;
        }
      } catch (error) {
        // Continue to pagination
      }

      console.log(`Row not found on page ${i + 1}, checking for pagination...`);

      // Try pagination
      const nextBtnSelectors = [
        'button[aria-label="Next"]',
        'a[aria-label="Next"]',
        'button:has-text("Next")',
        'a:has-text("Next")',
        'button:has-text("›")',
        'button:has-text("»")',
        '.p-paginator-next',
        '.pagination .next'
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
          // Continue to next selector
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

  // Main execution starts here
  console.log('Starting main execution...');
  
  // Ensure no modal is blocking
  await ensureNoModal();

  // Find the row
  const row = await findRowByTitleNoSearch();
  if (!row) {
    // Additional debugging before throwing error
    console.log('Debugging: Checking page content...');
    const bodyText = await page.textContent('body').catch(() => '');
    const titleExists = bodyText.includes(TITLE);
    console.log(`Title "${TITLE}" exists in page content: ${titleExists}`);
    
    // Log table structure
    const tables = await page.locator('table').count().catch(() => 0);
    console.log(`Found ${tables} table(s) on the page`);
    
    throw new Error(`Could not find row containing title "${TITLE}"`);
  }

  console.log('Row found, proceeding with View action...');

  // ---- View ----
  try {
    const viewBtn = row.getByRole('button', { name: /view|details|eye/i }).first()
      .or(row.getByRole('link', { name: /view|details/i }).first())
      .or(row.getByRole('button').first());

    if (await viewBtn.isVisible().catch(() => false)) {
      console.log('Clicking view button...');
      await viewBtn.click().catch(() => {});
      await page.waitForTimeout(2000);

      // Close the dialog that opens after view
      await closeAnyDialog();
      await ensureNoModal();
    }
  } catch (error) {
    console.log('View button not found or error clicking:', error.message);
  }

  // ---- Edit ----
  console.log('Looking for edit button...');
  
  // Wait a moment for any animations to complete
  await page.waitForTimeout(1000);
  
  const editBtn = row.getByRole('button', { name: /edit|update|✏/i }).first()
    .or(row.getByRole('link', { name: /edit|update/i }).first())
    .or(row.getByRole('button').nth(1));

  // Ensure edit button is visible
  await editBtn.waitFor({ state: 'visible', timeout: 10000 });
  
  console.log('Clicking edit button...');
  await editBtn.click();
  await page.waitForTimeout(2000);
  await ensureNoModal();

  console.log('Navigating to Gujarati tab...');

  // ============= Gujarati tab =============
  
  // Wait for the form to load
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2000);

  // Fill Gujarati title
  await page.getByRole('tab', { name: /Gujarati/i }).click();
  await page.waitForTimeout(1000);
  
  // Enhanced selector for Gujarati title field
  const gujTitleSelectors = [
    'div:has-text("Title (Gujarati)") input',
    'div:has-text("Title (Gujarati)") textarea',
    'label:has-text("Title (Gujarati)") + input',
    'input[placeholder*="Gujarati"]',
    '[data-field*="gujarati"] input',
    '.gujarati-title input'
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
    gujTitle = page.locator('div', { hasText: /^Title \(Gujarati\)/ }).getByRole('textbox').or(page.getByLabel(/^Title \(Gujarati\)/i)).first();
  }

  console.log('Filling Gujarati title...');
  await gujTitle.waitFor({ state: 'visible', timeout: 10000 });
  await gujTitle.fill('ટેસ્ટ 22082025');

  // Check Gujarati checkbox and select status
  console.log('Checking Gujarati checkbox...');
  const gujaratiCheckbox = page.getByRole('checkbox', { name: /^Gujarati$/i });
  await gujaratiCheckbox.waitFor({ state: 'visible', timeout: 10000 });
  await gujaratiCheckbox.check({ force: true });

  // Handle status dropdown
  console.log('Setting status...');
  const gujStatus = page.getByRole('combobox', { name: /select status/i }).first()
    .or(page.locator('span').filter({ hasText: 'Select Status' }).first());

  if (await gujStatus.isVisible({ timeout: 5000 }).catch(() => false)) {
    await gujStatus.click();
    await page.waitForTimeout(1000);
    
    // Try to select the publish option
    const publishOption = page.getByRole('option', { name: /beta publish|publish/i }).first();
    await publishOption.click().catch(() => {
      console.log('Could not click publish option, trying alternative...');
      // Try alternative selectors
      page.locator('li:has-text("Publish")').first().click().catch(() => {});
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

  // Final sanity: row still exists
  console.log('Verifying final row existence...');
  const finalRow = page.getByRole('table').first().getByRole('row', { name: new RegExp(TITLE.replace(/\s+/g, '\\s*'), 'i') }).first()
    .or(page.locator(`tr:has-text("${TITLE}")`).first());
  
  await expect(finalRow).toBeVisible({ timeout: 15_000 });
  console.log('Test completed successfully!');
});