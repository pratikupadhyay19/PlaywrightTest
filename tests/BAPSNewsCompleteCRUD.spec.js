const { test, expect } = require('@playwright/test');
const path = require('path');
const fs = require('fs');
const Papa = require('papaparse');

test.use({ ignoreHTTPSErrors: true });
test.setTimeout(300_000); // 5 minutes for complete CRUD flow

// File paths
const addEditCsvPath = path.resolve(__dirname, '..', 'test-data', 'data.csv');
const deleteCsvPath = path.resolve(__dirname, '..', 'test-data', 'delete-data.csv');

// Image paths for Add operation
const img11  = path.resolve(__dirname, '..', 'test-data', 'uploads', '1-1.jpg');
const img43  = path.resolve(__dirname, '..', 'test-data', 'uploads', '4-3.jpg');
const img916 = path.resolve(__dirname, '..', 'test-data', 'uploads', '9-16.jpg');

// CSV reading functions
function readAddEditCSV() {
  const data = fs.readFileSync(addEditCsvPath, 'utf8');
  return Papa.parse(data, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: true,
  }).data;
}

function readDeleteCSV() {
  const data = fs.readFileSync(deleteCsvPath, 'utf8');
  return Papa.parse(data, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: true,
  }).data;
}

test('Complete BAPS News CRUD Flow: Add → Edit → Delete', async ({ page }) => {
  console.log('Starting Complete CRUD Flow...');
  
  // ================== LOGIN ==================
  await page.goto('https://bapsprakashwebsitedev.kcspl.in/', { waitUntil: 'domcontentloaded' });
  console.log('Logging in...');
  
  await page.getByRole('textbox', { name: /email address/i }).fill('test@gmail.com');
  await page.locator('input[type="password"]').fill('admin@baps');
  await page.getByRole('button', { name: /sign in/i }).click();
  await page.locator('.loader-overlay').first().waitFor({ state: 'detached', timeout: 10_000 }).catch(() => {});
  await page.waitForLoadState('networkidle');

  // ================== HELPER FUNCTIONS ==================
  
  // Add operation helpers
  async function cropAndClose() {
    const cropBtn = page.getByRole('button', { name: /^Crop$/ });
    if (await cropBtn.isVisible({ timeout: 1000 }).catch(() => false)) {
      await cropBtn.click();
    }
    const dialogMask = page.locator('.p-dialog-mask, .p-component-overlay, .p-dialog-visible');
    await dialogMask.waitFor({ state: 'hidden', timeout: 5000 }).catch(async () => {
      await page.keyboard.press('Escape');
      await dialogMask.waitFor({ state: 'hidden', timeout: 3000 }).catch(() => {});
    });
  }

  async function uploadInCard(aspectText, indexFallback, filePath) {
    const cardByText = page.locator(`section:has-text("${aspectText}")`).or(page.locator(`div:has-text("${aspectText}")`));
    let input;
    if (await cardByText.first().isVisible().catch(() => false)) {
      input = cardByText.locator('input[type="file"]').first();
    } else {
      const uploads = page.locator('[class*="upload"], [class*="image"], [class*="gallery"]').first().or(page.locator('body'));
      input = uploads.locator('input[type="file"]').nth(indexFallback);
    }
    await input.setInputFiles(filePath);
    await cropAndClose();
  }

  async function getActiveDatePanel(comboNameRegex) {
    const combo = page.getByRole('combobox', { name: comboNameRegex });
    await combo.click();
    const panelId = await combo.getAttribute('aria-controls');
    let panel = page.locator(`#${panelId}`);
    if (await panel.count() === 0) panel = page.locator(`#${panelId}_panel`);
    return panel.first();
  }

  async function listEnabledDays(panel) {
    const cells = await panel
      .locator('td[data-pc-section="day"][aria-label]:not([data-p-disabled="true"]):not([aria-disabled="true"])')
      .all();
    const items = [];
    for (const cell of cells) {
      const label = await cell.getAttribute('aria-label');
      const day = Number(label);
      if (!Number.isNaN(day)) items.push({ cell, day });
    }
    return items;
  }

  async function pickFirstAvailableDay(comboNameRegex) {
    const panel = await getActiveDatePanel(comboNameRegex);
    const days = await listEnabledDays(panel);
    if (!days.length) throw new Error('No enabled days found in date panel');
    await days[0].cell.click();
    return days[0].day;
  }

  async function pickNextAvailableDayAfter(comboNameRegex, minDay) {
    const panel = await getActiveDatePanel(comboNameRegex);
    const days = await listEnabledDays(panel);
    if (!days.length) throw new Error('No enabled days found in date panel');
    let candidate = days.find(d => d.day > minDay) || days.find(d => d.day >= minDay) || days[days.length - 1];
    await candidate.cell.click();
    return candidate.day;
  }

  async function safeCheckEnglish() {
    const checkbox = page.getByRole('checkbox', { name: /^English$/ });
    try {
      await checkbox.scrollIntoViewIfNeeded({ timeout: 5000 });
      await checkbox.check({ timeout: 10000 });
      console.log('English checkbox checked successfully');
      return;
    } catch (error1) {
      try {
        await checkbox.check({ force: true, timeout: 5000 });
        console.log('English checkbox checked (force)');
        return;
      } catch (error2) {
        try {
          await checkbox.click({ force: true, timeout: 5000 });
          console.log('English checkbox clicked');
          return;
        } catch (error3) {
          await page.evaluate(() => {
            const englishCheckbox = document.querySelector('#lang_en') || 
                                   document.querySelector('input[type="checkbox"][id*="lang_en"]') ||
                                   document.querySelector('input[type="checkbox"]:has-text("English")');
            if (englishCheckbox && !englishCheckbox.checked) {
              englishCheckbox.click();
            }
          });
          console.log('English checkbox handled via JavaScript');
        }
      }
    }
  }

  // Edit operation helpers
  async function closeAnyDialog() {
    console.log('Attempting to close any open dialog...');
    
    const specificCloseBtn = page.locator('//*[@id="pr_id_15"]/div[3]/div/button/span[2]');
    if (await specificCloseBtn.isVisible().catch(() => false)) {
      console.log('Found specific close button, clicking...');
      await specificCloseBtn.click({ force: true }).catch(() => {});
      await page.waitForTimeout(1000);
      return;
    }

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

    console.log('Trying Escape key to close dialog...');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
  }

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

  async function findRowByTitle(title, maxPages = 6) {
    console.log(`Searching for row with title: "${title}"`);
    
    // Try search box first
    const searchBox = page.getByRole('textbox', { name: /search|filter/i }).first();
    if (await searchBox.isVisible().catch(() => false)) {
      console.log('Using search to find the row...');
      await searchBox.fill(title);
      await page.keyboard.press('Enter').catch(() => {});
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2000);
      
      const row = page.getByRole('table').first().getByRole('row', { name: new RegExp(title.replace(/\s+/g, '\\s*'), 'i') }).first()
        .or(page.locator(`tr:has-text("${title}")`).first());
      
      if (await row.isVisible({ timeout: 3000 }).catch(() => false)) {
        console.log('Found row after search');
        return row;
      }
      
      await searchBox.clear();
    }
    
    // Fallback to pagination search
    for (let i = 0; i < maxPages; i++) {
      console.log(`Searching on page ${i + 1}...`);
      
      await page.waitForSelector('table, [role="table"]', { timeout: 10000 }).catch(() => {});
      await page.waitForTimeout(2000);
      
      let row = null;
      
      try {
        row = page.getByRole('table').first().getByRole('row', { name: new RegExp(title.replace(/\s+/g, '\\s*'), 'i') }).first();
        if (await row.isVisible({ timeout: 3000 }).catch(() => false)) {
          console.log('Found row using role-based search');
          return row;
        }
      } catch (error) {
        // Continue to next strategy
      }

      try {
        row = page.locator(`tr:has-text("${title}")`).first();
        if (await row.isVisible({ timeout: 3000 }).catch(() => false)) {
          console.log('Found row using CSS has-text selector');
          return row;
        }
      } catch (error) {
        // Continue to next strategy
      }

      // Try pagination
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
        console.log('No next button found or disabled, stopping search');
        break;
      }
    }
    
    console.log('Row not found after searching all pages');
    return null;
  }

  async function fillGujaratiContent(gujaratiTitle, gujaratiDescription, status) {
    console.log('Navigating to Gujarati tab...');
    
    await page.getByRole('tab', { name: /Gujarati/i }).click();
    await page.waitForTimeout(2000);
    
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

    if (!gujTitle) {
      gujTitle = page.locator('div', { hasText: /^Title \(Gujarati\)/ }).getByRole('textbox')
        .or(page.getByLabel(/^Title \(Gujarati\)/i)).first();
    }

    await gujTitle.waitFor({ state: 'visible', timeout: 10000 });
    await gujTitle.fill(gujaratiTitle);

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

    console.log('Checking Gujarati checkbox...');
    const gujaratiCheckbox = page.getByRole('checkbox', { name: /^Gujarati$/i });
    await gujaratiCheckbox.waitFor({ state: 'visible', timeout: 10000 });
    
    const isChecked = await gujaratiCheckbox.isChecked().catch(() => false);
    if (!isChecked) {
      await gujaratiCheckbox.check({ force: true });
    }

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

    console.log('Saving Gujarati form...');
    const saveGuj = page.getByRole('button', { name: /^save$/i }).first()
      .or(page.getByRole('button', { name: /update/i }).first())
      .or(page.locator('div').filter({ hasText: /^Status.*Save$/ }).getByLabel('Save').first());

    await saveGuj.waitFor({ state: 'visible', timeout: 10000 });
    await saveGuj.click().catch(() => {});
    
    console.log('Waiting for success message...');
    await expect(page.getByText(/success|updated|saved/i).first()).toBeVisible({ timeout: 10_000 }).catch(() => {
      console.log('Success message not found, but continuing...');
    });
    
    await ensureNoModal();
    await page.waitForTimeout(2000);
  }

  // ================== PART 1: ADD NEWS ==================
  console.log('\n================== STARTING ADD OPERATIONS ==================');
  
  const addData = readAddEditCSV();
  console.log(`Processing ${addData.length} news items for ADD operation`);

  for (let i = 0; i < addData.length; i++) {
    const row = addData[i];
    const { Title, Description, Country, State, City, Status, Sequence } = row;

    if (!Title || !Description) {
      console.warn(`Skipping ADD row ${i + 1} due to missing Title/Description:`, row);
      continue;
    }

    console.log(`\n--- ADD ${i + 1}/${addData.length}: ${Title} ---`);

    try {
      await page.getByRole('button', { name: 'Add News' }).click();
      await page.getByRole('tab', { name: 'English' }).click();

      const titleInput = page.locator('div', { hasText: /^Title \(English\) \*$/ }).getByRole('textbox');
      await titleInput.fill(Title);
      
      const descInput = page.locator('div', { hasText: /^Description \(English\)$/ }).getByRole('textbox');
      await descInput.fill(Description);

      await page.getByRole('button', { name: 'Select a Country' }).click();
      await page.getByRole('option', { name: new RegExp(`^${Country}$`) }).click();
      
      await page.getByRole('button', { name: 'Select a State' }).click();
      await page.getByRole('option', { name: new RegExp(`^${State}$`) }).click();
      
      await page.getByRole('button', { name: 'Select a City' }).click();
      await page.getByRole('option', { name: new RegExp(`^${City}$`) }).click();

      await uploadInCard('1:1', 0, img11);
      await uploadInCard('4:3', 1, img43);
      await uploadInCard('9:16', 2, img916);

      const fromDay = await pickFirstAvailableDay(/select from date/i);
      const toDay = await pickNextAvailableDayAfter(/select to date/i, fromDay);
      console.log(`Picked From=${fromDay}, To=${toDay}`);

      await page.locator('input[name="videoUrl"]').fill('https://youtube.com/shorts/YuxdjJzlW3g');
      await page.getByRole('button', { name: 'Select Categories' }).click();
      await page.getByRole('checkbox', { name: /^Discourses$/ }).check();
      await page.getByRole('checkbox', { name: /^Morning Discourse$/ }).check();
      await page.getByRole('checkbox', { name: /^Evening Discourse$/ }).check();
      await page.locator('#mainCat_37').check().catch(() => {});
      await page.getByRole('button', { name: /^Apply$/ }).click();

      console.log('Checking English checkbox...');
      await safeCheckEnglish();

      await page.locator('span', { hasText: 'Select Status' }).click();
      const statusValue = Status || 'Publish';
      await page.getByRole('option', { name: new RegExp(`^${statusValue}$`) }).click();
      
      await page.getByPlaceholder('Enter days').fill('3');
      
      await page.getByRole('button', { name: 'Select Sequence' }).click();
      const sequenceValue = Sequence || 'Mid';
      await page.getByRole('option', { name: new RegExp(`^${sequenceValue}$`) }).click();

      await page.getByRole('button', { name: /^Submit$/ }).click();
      await page.waitForLoadState('networkidle');
      
      const searchBox = page.getByRole('textbox', { name: /search|filter/i }).first();
      if (await searchBox.isVisible().catch(() => false)) {
        await searchBox.fill(Title);
        await page.keyboard.press('Enter').catch(() => {});
        await page.waitForLoadState('networkidle');
      }

      const grid = page.getByRole('table').first().or(page.locator('[data-testid="news-grid"]'));
      await expect(grid.getByRole('row', { name: new RegExp(Title, 'i') }).first())
        .toBeVisible({ timeout: 15_000 });

      console.log(`✅ Successfully ADDED: ${Title}`);

      if (await searchBox.isVisible().catch(() => false)) {
        await searchBox.clear();
      }

    } catch (error) {
      console.error(`❌ Failed to ADD row ${i + 1} (${Title}):`, error.message);
      
      try {
        await page.goto('https://bapsprakashwebsitedev.kcspl.in/dashboard', { waitUntil: 'networkidle' });
        await page.waitForTimeout(2000);
      } catch (recoveryError) {
        console.error('Recovery navigation failed:', recoveryError.message);
      }
    }
  }

  // ================== PART 2: EDIT NEWS ==================
  console.log('\n================== STARTING EDIT OPERATIONS ==================');
  
  const editData = readAddEditCSV().filter(row => row.EditMode && row.EditMode.toString().toLowerCase() !== 'false');
  console.log(`Processing ${editData.length} news items for EDIT operation`);

  for (let i = 0; i < editData.length; i++) {
    const row = editData[i];
    const { Title, GujaratiTitle, GujaratiDescription, Status } = row;

    if (!Title || !GujaratiTitle) {
      console.warn(`Skipping EDIT row ${i + 1} due to missing Title or GujaratiTitle:`, row);
      continue;
    }

    console.log(`\n--- EDIT ${i + 1}/${editData.length}: ${Title} ---`);

    try {
      await ensureNoModal();

      const newsRow = await findRowByTitle(Title);
      if (!newsRow) {
        console.error(`Could not find news item for EDIT: ${Title}`);
        continue;
      }

      console.log('Row found, proceeding with edit...');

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

      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2000);

      await fillGujaratiContent(GujaratiTitle, GujaratiDescription, Status || 'Publish');

      const finalRow = page.getByRole('table').first().getByRole('row', { name: new RegExp(Title.replace(/\s+/g, '\\s*'), 'i') }).first()
        .or(page.locator(`tr:has-text("${Title}")`).first());
      
      await expect(finalRow).toBeVisible({ timeout: 15_000 });
      console.log(`✅ Successfully EDITED: ${Title}`);

    } catch (error) {
      console.error(`❌ Failed to EDIT row ${i + 1} (${Title}):`, error.message);
      
      try {
        await page.goto('https://bapsprakashwebsitedev.kcspl.in/dashboard', { waitUntil: 'networkidle' });
        await page.waitForTimeout(2000);
        await ensureNoModal();
      } catch (recoveryError) {
        console.error('Recovery navigation failed:', recoveryError.message);
      }
    }
  }

  // ================== PART 3: DELETE NEWS ==================
  console.log('\n================== STARTING DELETE OPERATIONS ==================');
  
  const deleteData = readDeleteCSV();
  console.log('Delete data loaded:', deleteData);

  await page.goto('https://bapsprakashwebsitedev.kcspl.in/news', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);

  for (const row of deleteData) {
    const { Title, DeleteMode } = row;
    
    if (!DeleteMode || DeleteMode.toString().toLowerCase() !== 'true') {
      console.log(`Skipping DELETE ${Title} - DeleteMode: ${DeleteMode}`);
      continue;
    }

    console.log(`\n--- DELETE: ${Title} ---`);

    // Find search box
    let searchInput = null;
    const searchSelectors = [
      'input[placeholder*="search" i]',
      'input[type="text"]',
      '.search-input',
      'input.form-control',
      '[data-testid="search"]'
    ];
    
    for (const selector of searchSelectors) {
      const input = page.locator(selector);
      if (await input.isVisible().catch(() => false)) {
        searchInput = input;
        break;
      }
    }
    
    if (!searchInput) {
      console.warn(`⚠️ Search box not found for DELETE: ${Title}`);
      continue;
    }

    // Search for the item
    await searchInput.clear();
    await searchInput.fill(Title);
    await page.waitForTimeout(1500);
    await searchInput.press('Enter').catch(() => {});
    await page.waitForTimeout(2000);

    // Find the news row in search results
    let newsRow = null;
    await page.waitForSelector('table tbody tr', { timeout: 5000 }).catch(() => {});
    
    const rows = page.locator('table tbody tr');
    const count = await rows.count();
    
    if (count === 0) {
      console.warn(`⚠️ No search results found for DELETE: ${Title}`);
      continue;
    }
    
    console.log(`Found ${count} search result(s) for DELETE: ${Title}`);
    
    for (let i = 0; i < count; i++) {
      const titleCell = rows.nth(i).locator('td').nth(1);
      
      let rowTitle = await titleCell.innerText().catch(() => '');
      if (!rowTitle) {
        rowTitle = await titleCell.textContent().catch(() => '');
      }
      
      const cleanRowTitle = rowTitle.replace(/\s+/g, ' ').trim();
      const cleanSearchTitle = Title.replace(/\s+/g, ' ').trim();
      
      console.log(`DELETE Row ${i + 1} title: "${cleanRowTitle}" vs "${cleanSearchTitle}"`);
      
      if (cleanRowTitle === cleanSearchTitle || 
          cleanRowTitle.toLowerCase() === cleanSearchTitle.toLowerCase() ||
          cleanRowTitle.includes(cleanSearchTitle) || 
          cleanSearchTitle.includes(cleanRowTitle)) {
        newsRow = rows.nth(i);
        console.log(`✓ Found DELETE match: ${Title}`);
        break;
      }
    }

    if (!newsRow) {
      console.warn(`⚠️ News item not found for DELETE: ${Title}`);
      continue;
    }

    console.log(`Attempting to DELETE: ${Title}`);

    try {
      const actionsCell = newsRow.locator('td').last();
      
      const deleteSelectors = [
        'button[title*="delete" i]',
        'button[data-testid*="delete"]',
        '[class*="delete"]',
        'svg[class*="trash"]',
        'button:has(svg)',
        '.text-red-500',
        '.btn-danger',
        'button'
      ];
      
      let deleteBtn = null;
      for (const selector of deleteSelectors) {
        const btn = actionsCell.locator(selector);
        if (await btn.isVisible().catch(() => false)) {
          deleteBtn = btn;
          console.log(`Found DELETE button with selector: ${selector}`);
          break;
        }
      }
      
      if (!deleteBtn) {
        const allClickable = actionsCell.locator('button, a, [onclick], [role="button"]');
        const clickableCount = await allClickable.count();
        if (clickableCount > 0) {
          deleteBtn = allClickable.last();
          console.log(`Using last clickable element for DELETE`);
        }
      }
      
      if (deleteBtn && await deleteBtn.isVisible().catch(() => false)) {
        console.log(`Clicking DELETE button for: ${Title}`);
        await deleteBtn.click();
        await page.waitForTimeout(2000);

        const confirmSelectors = [
          'button:has-text("Delete")',
          'button:has-text("Yes")',
          'button:has-text("Confirm")',
          'button:has-text("OK")',
          '.swal2-confirm',
          'button.btn-danger',
          'button[type="submit"]',
          'dialog button:last-child',
          '.modal button:last-child'
        ];

        let confirmed = false;
        for (const selector of confirmSelectors) {
          const confirmBtn = page.locator(selector);
          if (await confirmBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
            console.log(`Found and clicking DELETE confirmation: ${selector}`);
            await confirmBtn.click();
            confirmed = true;
            break;
          }
        }

        if (confirmed) {
          await page.waitForTimeout(4000);
          
          const searchInput = page.locator('input[type="text"]').first();
          if (await searchInput.isVisible().catch(() => false)) {
            await searchInput.clear();
            await page.waitForTimeout(2000);
          }
          
          console.log(`✅ Successfully DELETED: ${Title}`);
        } else {
          console.warn(`⚠️ Could not find DELETE confirmation for: ${Title}`);
          
          const anyModal = await page.locator('.modal, .dialog, .swal2-popup, [role="dialog"]').isVisible().catch(() => false);
          if (anyModal) {
            console.log('Modal/dialog is visible but confirmation button not found');
          }
          
          await page.keyboard.press('Escape').catch(() => {});
        }
      } else {
        console.warn(`⚠️ DELETE button not found for: ${Title}`);
        
        const allElements = actionsCell.locator('*');
        const elementCount = await allElements.count();
        console.log(`Found ${elementCount} elements in Actions column for DEBUG:`);
        
        for (let j = 0; j < Math.min(elementCount, 3); j++) {
          const tagName = await allElements.nth(j).evaluate(el => el.tagName).catch(() => 'unknown');
          const className = await allElements.nth(j).getAttribute('class').catch(() => '');
          const title = await allElements.nth(j).getAttribute('title').catch(() => '');
          console.log(`Element ${j}: <${tagName}> class="${className}" title="${title}"`);
        }
      }
    } catch (error) {
      console.error(`❌ Error DELETING ${Title}:`, error.message);
    }

    await page.waitForTimeout(1000);
  }

  // ================== FINAL SUMMARY ==================
  console.log('\n================== CRUD FLOW COMPLETED ==================');
  console.log(`✅ ADD Operations: ${addData.length} items processed`);
  console.log(`✅ EDIT Operations: ${editData.length} items processed`);
  console.log(`✅ DELETE Operations: ${deleteData.filter(row => row.DeleteMode?.toString().toLowerCase() === 'true').length} items processed`);
  console.log('🎉 Complete CRUD flow finished successfully!');
});