// tests/BAPSNewsAdd.spec.js  (CommonJS)
const { test, expect } = require('@playwright/test');
const path = require('path');

test.use({ ignoreHTTPSErrors: true });
test.setTimeout(90_000); // extra headroom for first run / uploads

// Absolute paths to your images under test-data\uploads
const img11  = path.resolve(__dirname, '..', 'test-data', 'uploads', '1-1.jpg');
const img43  = path.resolve(__dirname, '..', 'test-data', 'uploads', '4-3.jpg');
const img916 = path.resolve(__dirname, '..', 'test-data', 'uploads', '9-16.jpg');

test('News add (English) with uploads + publish', async ({ page }) => {
  // --- Login ---
  await page.goto('https://bapsprakashwebsitedev.kcspl.in/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('textbox', { name: /email address/i }).fill('test@gmail.com');
  await page.locator('input[type="password"]').fill('admin@baps');
  await page.getByRole('button', { name: /sign in/i }).click();
  await page.locator('.loader-overlay').first().waitFor({ state: 'detached', timeout: 10_000 }).catch(() => {});

  // --- Navigate to Add News (English) ---
  await page.getByRole('button', { name: 'Add News' }).click();
  await page.getByRole('tab', { name: 'English' }).click();

  // Title / Description
  await page.locator('div', { hasText: /^Title \(English\) \*$/ }).getByRole('textbox').fill('Test News  22082025');
  await page.locator('div', { hasText: /^Description \(English\)$/ }).getByRole('textbox').fill('Test News Desc 22082025');

  // Location selectors
  await page.getByRole('button', { name: 'Select a Country' }).click();
  await page.getByRole('option', { name: /^India$/ }).click();
  await page.getByRole('button', { name: 'Select a State' }).click();
  await page.getByRole('option', { name: /^Maharashtra$/ }).click();
  await page.getByRole('button', { name: 'Select a City' }).click();
  await page.getByRole('option', { name: /^Pune$/ }).click();

  // ---------- Helpers ----------
  async function cropAndClose() {
    // Click Crop if visible
    const cropBtn = page.getByRole('button', { name: /^Crop$/ });
    if (await cropBtn.isVisible({ timeout: 1000 }).catch(() => false)) {
      await cropBtn.click();
    }
    // Ensure any dialog/mask is gone
    const dialogMask = page.locator('.p-dialog-mask, .p-component-overlay, .p-dialog-visible');
    await dialogMask.waitFor({ state: 'hidden', timeout: 5000 }).catch(async () => {
      await page.keyboard.press('Escape');
      await dialogMask.waitFor({ state: 'hidden', timeout: 3000 }).catch(() => {});
    });
  }

  // Upload in a specific card by aspect text; fallback to index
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

  // PrimeReact date helpers
  async function getActiveDatePanel(comboNameRegex) {
    const combo = page.getByRole('combobox', { name: comboNameRegex });
    await combo.click(); // open panel
    const panelId = await combo.getAttribute('aria-controls'); // e.g., pr_id_35 or pr_id_35_panel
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
  // ---------- End helpers ----------

  // --- Image uploads (hidden inputs) ---
  await uploadInCard('1:1', 0, img11);
  await uploadInCard('4:3', 1, img43);
  await uploadInCard('9:16', 2, img916);

  // --- Dynamic Dates (works any day) ---
  const fromDay = await pickFirstAvailableDay(/select from date/i);
  const toDay   = await pickNextAvailableDayAfter(/select to date/i, fromDay);
  console.log(`Picked From=${fromDay}, To=${toDay}`);

  // Video URL + Categories
  await page.locator('input[name="videoUrl"]').fill('https://youtube.com/shorts/YuxdjJzlW3g');
  await page.getByRole('button', { name: 'Select Categories' }).click();
  await page.getByRole('checkbox', { name: /^Discourses$/ }).check();
  await page.getByRole('checkbox', { name: /^Morning Discourse$/ }).check();
  await page.getByRole('checkbox', { name: /^Evening Discourse$/ }).check();
  await page.locator('#mainCat_37').check().catch(() => {});
  await page.getByRole('button', { name: /^Apply$/ }).click();

  // Publication / Sequence
  await page.getByRole('checkbox', { name: /^English$/ }).check();
  await page.locator('span', { hasText: 'Select Status' }).click();
  await page.getByRole('option', { name: /^Publish$/ }).click();
  await page.getByPlaceholder('Enter days').fill('3');
  await page.getByRole('button', { name: 'Select Sequence' }).click();
  await page.getByRole('option', { name: /^Mid$/ }).click();

  // Submit
  await page.getByRole('button', { name: /^Submit$/ }).click();

  // Filter then assert in the grid (avoid duplicate matches like toast + grid)
  await page.waitForLoadState('networkidle');
  const searchBox = page.getByRole('textbox', { name: /search|filter/i }).first();
  if (await searchBox.isVisible().catch(() => false)) {
    await searchBox.fill('Test News  22082025');
    await page.keyboard.press('Enter').catch(() => {});
    await page.waitForLoadState('networkidle');
  }

  const grid = page.getByRole('table').first().or(page.locator('[data-testid="news-grid"]'));
  await expect(grid.getByRole('row', { name: /Test News\s*22082025/i }).first()).toBeVisible({ timeout: 15_000 });

  // Logout (optional)
  //await page.getByRole('button', { name: /Admin \| Super Admin/i }).click();
  //await page.getByRole('link', { name: /sign out/i }).click();
  //await expect(page.getByRole('button', { name: /sign in/i })).toBeVisible();
});
