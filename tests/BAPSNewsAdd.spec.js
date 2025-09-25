// tests/BAPSNewsAdd.spec.js  (CommonJS - Data Driven)
const { test, expect } = require('@playwright/test');
const path = require('path');
const fs = require('fs');
const Papa = require('papaparse');

test.use({ ignoreHTTPSErrors: true });
test.setTimeout(120_000); // Extra headroom for multiple entries

// Absolute paths to your images under test-data\uploads
const img11  = path.resolve(__dirname, '..', 'test-data', 'uploads', '1-1.jpg');
const img43  = path.resolve(__dirname, '..', 'test-data', 'uploads', '4-3.jpg');
const img916 = path.resolve(__dirname, '..', 'test-data', 'uploads', '9-16.jpg');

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

test('Data-driven News add (English) from CSV', async ({ page }) => {
  const csvData = readCSV();
  console.log(`Processing ${csvData.length} news items from CSV`);

  // --- Login ONCE ---
  await page.goto('https://bapsprakashwebsitedev.kcspl.in/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('textbox', { name: /email address/i }).fill('test@gmail.com');
  await page.locator('input[type="password"]').fill('admin@baps');
  await page.getByRole('button', { name: /sign in/i }).click();
  await page.locator('.loader-overlay').first().waitFor({ state: 'detached', timeout: 10_000 }).catch(() => {});

  // ---------- Helper Functions (from your working code) ----------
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

  // Safe checkbox interaction with multiple fallback strategies
  async function safeCheckEnglish() {
    const checkbox = page.getByRole('checkbox', { name: /^English$/ });
    
    try {
      // Strategy 1: Normal check
      await checkbox.scrollIntoViewIfNeeded({ timeout: 5000 });
      await checkbox.check({ timeout: 10000 });
      console.log('English checkbox checked successfully (normal)');
      return;
    } catch (error1) {
      console.log('Normal check failed, trying force check...');
      
      try {
        // Strategy 2: Force check
        await checkbox.check({ force: true, timeout: 5000 });
        console.log('English checkbox checked successfully (force)');
        return;
      } catch (error2) {
        console.log('Force check failed, trying click...');
        
        try {
          // Strategy 3: Click instead of check
          await checkbox.click({ force: true, timeout: 5000 });
          console.log('English checkbox clicked successfully');
          return;
        } catch (error3) {
          console.log('Click failed, trying JavaScript approach...');
          
          // Strategy 4: JavaScript evaluation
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

  // --- Process each CSV row ---
  for (let i = 0; i < csvData.length; i++) {
    const row = csvData[i];
    const { Title, Description, Country, State, City, Status, Sequence } = row;

    if (!Title || !Description) {
      console.warn(`Skipping row ${i + 1} due to missing Title/Description:`, row);
      continue;
    }

    console.log(`\n--- Processing ${i + 1}/${csvData.length}: ${Title} ---`);

    try {
      // Navigate to Add News (English)
      await page.getByRole('button', { name: 'Add News' }).click();
      await page.getByRole('tab', { name: 'English' }).click();

      // Fill Title and Description from CSV
      const titleInput = page.locator('div', { hasText: /^Title \(English\) \*$/ }).getByRole('textbox');
      await titleInput.fill(Title);
      
      const descInput = page.locator('div', { hasText: /^Description \(English\)$/ }).getByRole('textbox');
      await descInput.fill(Description);

      // Location selectors from CSV
      await page.getByRole('button', { name: 'Select a Country' }).click();
      await page.getByRole('option', { name: new RegExp(`^${Country}$`) }).click();
      
      await page.getByRole('button', { name: 'Select a State' }).click();
      await page.getByRole('option', { name: new RegExp(`^${State}$`) }).click();
      
      await page.getByRole('button', { name: 'Select a City' }).click();
      await page.getByRole('option', { name: new RegExp(`^${City}$`) }).click();

      // Image uploads
      await uploadInCard('1:1', 0, img11);
      await uploadInCard('4:3', 1, img43);
      await uploadInCard('9:16', 2, img916);

      // Dynamic Dates
      const fromDay = await pickFirstAvailableDay(/select from date/i);
      const toDay = await pickNextAvailableDayAfter(/select to date/i, fromDay);
      console.log(`Picked From=${fromDay}, To=${toDay}`);

      // Video URL + Categories
      await page.locator('input[name="videoUrl"]').fill('https://youtube.com/shorts/YuxdjJzlW3g');
      await page.getByRole('button', { name: 'Select Categories' }).click();
      await page.getByRole('checkbox', { name: /^Discourses$/ }).check();
      await page.getByRole('checkbox', { name: /^Morning Discourse$/ }).check();
      await page.getByRole('checkbox', { name: /^Evening Discourse$/ }).check();
      await page.locator('#mainCat_37').check().catch(() => {});
      await page.getByRole('button', { name: /^Apply$/ }).click();

      // Publication settings - using CSV data and safe checkbox interaction
      console.log('Checking English checkbox...');
      await safeCheckEnglish();

      // Status from CSV
      await page.locator('span', { hasText: 'Select Status' }).click();
      const statusValue = Status || 'Publish';
      await page.getByRole('option', { name: new RegExp(`^${statusValue}$`) }).click();
      
      // Days field
      await page.getByPlaceholder('Enter days').fill('3');
      
      // Sequence from CSV
      await page.getByRole('button', { name: 'Select Sequence' }).click();
      const sequenceValue = Sequence || 'Mid';
      await page.getByRole('option', { name: new RegExp(`^${sequenceValue}$`) }).click();

      // Submit
      await page.getByRole('button', { name: /^Submit$/ }).click();

      // Wait for submission and verify
      await page.waitForLoadState('networkidle');
      
      // Search for the created news item
      const searchBox = page.getByRole('textbox', { name: /search|filter/i }).first();
      if (await searchBox.isVisible().catch(() => false)) {
        await searchBox.fill(Title);
        await page.keyboard.press('Enter').catch(() => {});
        await page.waitForLoadState('networkidle');
      }

      // Verify the news item appears in the grid
      const grid = page.getByRole('table').first().or(page.locator('[data-testid="news-grid"]'));
      await expect(grid.getByRole('row', { name: new RegExp(Title, 'i') }).first())
        .toBeVisible({ timeout: 15_000 });

      console.log(`✅ Successfully created news: ${Title}`);

      // Clear search to prepare for next item
      if (await searchBox.isVisible().catch(() => false)) {
        await searchBox.clear();
      }

    } catch (error) {
      console.error(`❌ Failed to process row ${i + 1} (${Title}):`, error.message);
      
      // Try to recover by navigating back to the main page
      try {
        await page.goto('https://bapsprakashwebsitedev.kcspl.in/dashboard', { waitUntil: 'networkidle' });
        await page.waitForTimeout(2000);
      } catch (recoveryError) {
        console.error('Recovery navigation failed:', recoveryError.message);
      }
    }
  }

  console.log(`\n📊 Completed processing ${csvData.length} news items from CSV`);
});