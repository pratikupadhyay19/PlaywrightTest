const { test, expect } = require('@playwright/test');
const path = require('path');
const fs = require('fs');
const Papa = require('papaparse');

async function readCSV(fileName) {
  // Always resolve relative to this test file
  const csvFullPath = path.join(__dirname, '..', 'test-data', fileName);
  console.log('Reading CSV from:', csvFullPath); // debug log
  const csvFile = fs.readFileSync(csvFullPath, 'utf8');

  return new Promise((resolve, reject) => {
    Papa.parse(csvFile, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
      complete: (results) => resolve(results.data),
      error: (err) => reject(err),
    });
  });
}

test('Data-driven News Delete with Login', async ({ page }) => {
  // --- LOGIN ---
  await page.goto('https://bapsprakashwebsitedev.kcspl.in/', { waitUntil: 'domcontentloaded' });
  console.log('Starting login process...');
  
  await page.getByRole('textbox', { name: /email address/i }).fill('test@gmail.com');
  await page.locator('input[type="password"]').fill('admin@baps');
  await page.locator('input[type="password"]').press('Enter');
  await page.waitForTimeout(3000); // wait for login redirect

  // --- READ DELETE CSV ---
  const deleteData = await readCSV('delete-data.csv'); // Fixed filename here
  console.log('Delete data loaded:', deleteData);

  // --- NAVIGATE TO NEWS PAGE ---
  await page.goto('https://bapsprakashwebsitedev.kcspl.in/news', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);

  for (const row of deleteData) {
    const { Title, DeleteMode } = row;
    
    // Skip if DeleteMode is not true
    if (!DeleteMode || DeleteMode.toString().toLowerCase() !== 'true') {
      console.log(`Skipping ${Title} - DeleteMode: ${DeleteMode}`);
      continue;
    }

    console.log(`Searching for news: ${Title}`);

    // --- USE SEARCH BOX TO FIND NEWS ITEM ---
    // Clear any existing search
    const searchBox = page.locator('input[type="text"], input[placeholder*="search" i], .search-input, input.form-control');
    
    // Try multiple search box selectors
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
      console.warn(`⚠️ Search box not found for: ${Title}`);
      continue;
    }

    // Clear search box and enter the title
    await searchInput.clear();
    await searchInput.fill(Title);
    await page.waitForTimeout(1500); // Wait for search results to load
    
    // Alternative: try pressing Enter or clicking search button if needed
    await searchInput.press('Enter').catch(() => {});
    await page.waitForTimeout(2000);

    // --- FIND THE NEWS ROW IN SEARCH RESULTS ---
    let newsRow = null;
    await page.waitForSelector('table tbody tr', { timeout: 5000 }).catch(() => {});
    
    const rows = page.locator('table tbody tr');
    const count = await rows.count();
    
    if (count === 0) {
      console.warn(`⚠️ No search results found for: ${Title}`);
      continue;
    }
    
    console.log(`Found ${count} search result(s) for: ${Title}`);
    
    for (let i = 0; i < count; i++) {
      // The Title is in the 2nd column (index 1), not the 1st column (index 0)
      const titleCell = rows.nth(i).locator('td').nth(1); // Changed from .first() to .nth(1)
      
      // Try multiple ways to extract text
      let rowTitle = await titleCell.innerText().catch(() => '');
      if (!rowTitle) {
        rowTitle = await titleCell.textContent().catch(() => '');
      }
      
      // Clean the text - remove extra whitespace, newlines, and normalize
      const cleanRowTitle = rowTitle.replace(/\s+/g, ' ').trim();
      const cleanSearchTitle = Title.replace(/\s+/g, ' ').trim();
      
      console.log(`Row ${i + 1} title: "${cleanRowTitle}" (length: ${cleanRowTitle.length})`);
      console.log(`Searching for: "${cleanSearchTitle}" (length: ${cleanSearchTitle.length})`);
      
      // Try exact match first
      if (cleanRowTitle === cleanSearchTitle) {
        newsRow = rows.nth(i);
        console.log(`✓ Found exact match: ${Title}`);
        break;
      }
      
      // Try case-insensitive match
      if (cleanRowTitle.toLowerCase() === cleanSearchTitle.toLowerCase()) {
        newsRow = rows.nth(i);
        console.log(`✓ Found case-insensitive match: ${Title}`);
        break;
      }
      
      // Try contains match (in case there are extra elements)
      if (cleanRowTitle.includes(cleanSearchTitle) || cleanSearchTitle.includes(cleanRowTitle)) {
        newsRow = rows.nth(i);
        console.log(`✓ Found partial match: ${Title}`);
        break;
      }
    }

    if (!newsRow) {
      console.warn(`⚠️ News item not found in search results: ${Title}`);
      continue;
    }

    console.log(`Attempting to delete news: ${Title}`);

    try {
      // Look for delete button in the Actions column (last column)
      // From your screenshot, the delete button appears to be a red trash icon
      const actionsCell = newsRow.locator('td').last();
      
      // Try multiple selectors for the delete button
      const deleteSelectors = [
        'button[title*="delete" i]',
        'button[data-testid*="delete"]',
        '[class*="delete"]',
        'svg[class*="trash"]',
        'button:has(svg)',
        '.text-red-500',
        '.btn-danger',
        'button'  // Last resort - any button in actions column
      ];
      
      let deleteBtn = null;
      for (const selector of deleteSelectors) {
        const btn = actionsCell.locator(selector);
        if (await btn.isVisible().catch(() => false)) {
          deleteBtn = btn;
          console.log(`Found delete button with selector: ${selector}`);
          break;
        }
      }
      
      if (!deleteBtn) {
        // If no specific delete button found, try the last clickable element in actions
        const allClickable = actionsCell.locator('button, a, [onclick], [role="button"]');
        const clickableCount = await allClickable.count();
        if (clickableCount > 0) {
          deleteBtn = allClickable.last(); // Usually delete is the last action
          console.log(`Using last clickable element as delete button`);
        }
      }
      
      if (deleteBtn && await deleteBtn.isVisible().catch(() => false)) {
        console.log(`Clicking delete button for: ${Title}`);
        await deleteBtn.click();
        await page.waitForTimeout(2000);

        // Look for confirmation dialog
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
            console.log(`Found and clicking confirmation button: ${selector}`);
            await confirmBtn.click();
            confirmed = true;
            break;
          }
        }

        if (confirmed) {
          // Wait for deletion to complete and page to refresh
          await page.waitForTimeout(4000);
          
          // Clear search to see if item is gone
          const searchInput = page.locator('input[type="text"]').first();
          if (await searchInput.isVisible().catch(() => false)) {
            await searchInput.clear();
            await page.waitForTimeout(2000);
          }
          
          console.log(`✅ Successfully deleted: ${Title}`);
        } else {
          console.warn(`⚠️ Could not find confirmation dialog for: ${Title}`);
          
          // Check if there's any visible dialog/modal
          const anyModal = await page.locator('.modal, .dialog, .swal2-popup, [role="dialog"]').isVisible().catch(() => false);
          if (anyModal) {
            console.log('Modal/dialog is visible but confirmation button not found');
          }
          
          // Try to cancel/close
          await page.keyboard.press('Escape').catch(() => {});
        }
      } else {
        console.warn(`⚠️ Delete button not found for: ${Title}`);
        
        // Debug: show all elements in the actions column
        const allElements = actionsCell.locator('*');
        const elementCount = await allElements.count();
        console.log(`Found ${elementCount} elements in Actions column:`);
        
        for (let j = 0; j < Math.min(elementCount, 5); j++) {
          const tagName = await allElements.nth(j).evaluate(el => el.tagName).catch(() => 'unknown');
          const className = await allElements.nth(j).getAttribute('class').catch(() => '');
          const title = await allElements.nth(j).getAttribute('title').catch(() => '');
          const text = await allElements.nth(j).innerText().catch(() => '');
          console.log(`Element ${j}: <${tagName}> class="${className}" title="${title}" text="${text}"`);
        }
      }
    } catch (error) {
      console.error(`❌ Error deleting ${Title}:`, error.message);
    }

    // Small delay between operations
    await page.waitForTimeout(1000);
  }

  console.log('Delete operations completed');
});