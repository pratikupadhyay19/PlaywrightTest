import { test, expect } from '@playwright/test';

test('Document Category Master CRUD Operations', async ({ page }) => {
  const documentCategoryName = 'document220925';
  const originalDescription = 'document desc';
  const updatedDescription = 'document desc updated';

  // Step 1: Login
  await page.goto('https://hcpfrontendqa.rysun.in/');
  await page.getByRole('button', { name: 'Other Account using Username' }).click();
  await page.getByRole('textbox', { name: 'Username' }).fill('pratik');
  await page.getByRole('textbox', { name: 'Password' }).fill('Ganpati@7');
  await page.getByRole('button', { name: 'Login' }).click();
  await page.waitForLoadState('networkidle');

  // Step 2: Navigate to Document Category Master
  await page.getByRole('link', { name: 'Masters' }).click();
  await page.getByRole('heading', { name: 'Client Management' }).click();
  await page.getByRole('button', { name: 'Document Category' }).click();
  await page.waitForLoadState('networkidle');

  // Step 3: CREATE
  console.log('Creating new document category...');
  await page.getByRole('button', { name: 'Add' }).click();
  await page.waitForLoadState('networkidle');

  try {
    await page.getByRole('textbox', { name: 'Document Category Name' }).fill(documentCategoryName);
  } catch {
    await page.locator('input').first().fill(documentCategoryName);
  }

  try {
    await page.getByRole('textbox', { name: 'Description' }).fill(originalDescription);
  } catch {
    await page.locator('textarea').first().fill(originalDescription);
  }

  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('Document Category Master created successfully')).toBeVisible({ timeout: 10000 });
  console.log('✅ CREATE: Document Category Master created successfully');

  await page.waitForTimeout(2000);

  // Step 4: SEARCH for the record
  const searchBox = page.locator('input[placeholder*="Search"], input[type="search"]').first();
  await searchBox.fill(documentCategoryName);
  await expect(searchBox).toBeVisible({ timeout: 10000 });

// --- Step 5: VIEW - Document Category ---
console.log('Viewing document category record...');

// util: escape string for RegExp
const escapeRx = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Find the row by a cell that matches the documentCategoryName text
const row = page.locator('tr').filter({
  has: page.getByRole('cell', { name: new RegExp(`\\b${escapeRx(documentCategoryName)}\\b`, 'i') })
}).first();

await expect(row).toBeVisible({ timeout: 10000 });

// Find the kebab/actions button inside the row (try several options)
let menuOpener = row.locator('button[aria-haspopup="menu"]').first();
if ((await menuOpener.count()) === 0) {
  menuOpener = row.getByRole('button', { name: /more|actions|options|open menu/i }).first();
}
if ((await menuOpener.count()) === 0) {
  // fallback to your class
  menuOpener = row.locator('.iconify.iconify--tabler.minimal__iconify__root.css-7cn4m5').first();
}

await expect(menuOpener).toBeVisible({ timeout: 5000 });

// Click and wait for MUI Menu (portal under <body>) to appear; retry once if needed
await menuOpener.click();
let menu = page.getByRole('menu');

try {
  await expect(menu).toBeVisible({ timeout: 3000 });
} catch {
  await menuOpener.click(); // retry if first click was swallowed by animation
  menu = page.getByRole('menu');
  await expect(menu).toBeVisible({ timeout: 5000 });
}

// Click "View" inside the visible menu
const viewItem = menu.getByRole('menuitem', { name: /^view$/i }).first();
await expect(viewItem).toBeVisible({ timeout: 5000 });
await viewItem.click();

// Verify view page (Back to List) then return
await expect(page.getByRole('button', { name: /back to list/i })).toBeVisible({ timeout: 10000 });
console.log('✅ Successfully reached view page');

await page.getByRole('button', { name: /back to list/i }).click();

// --- Step 6: EDIT ---
console.log('Editing document category record...');

// Reuse the existing search box; if not present, find a fallback
let sb = (typeof searchBox !== 'undefined')
  ? searchBox
  : page.getByPlaceholder(/search|filter/i).first();
if ((await sb.count()) === 0) {
  sb = page.locator('header input, [role="toolbar"] input, .MuiToolbar-root input').first();
}
await sb.fill(documentCategoryName);
// If your grid needs Enter to apply the filter, uncomment:
// await page.keyboard.press('Enter');

// Re-locate the row by Name cell text (escapeRx already defined above)
const editRow = page.locator('tr').filter({
  has: page.getByRole('cell', { name: new RegExp(`\\b${escapeRx(documentCategoryName)}\\b`, 'i') })
}).first();
await expect(editRow).toBeVisible({ timeout: 10000 });

// Open the row actions (⋮) with uniquely named vars to avoid clashes
let editMenuOpener = editRow.locator('button[aria-haspopup="menu"]').first();
if ((await editMenuOpener.count()) === 0) {
  // fallback to your class selector
  editMenuOpener = editRow.locator('.iconify.iconify--tabler.minimal__iconify__root.css-7cn4m5').first();
}
await expect(editMenuOpener).toBeVisible({ timeout: 5000 });
await editMenuOpener.click();

// Wait for the MUI menu (portal) – unique name too
let editActionMenu = page.getByRole('menu');
try {
  await expect(editActionMenu).toBeVisible({ timeout: 3000 });
} catch {
  await editMenuOpener.click(); // retry if first click was swallowed by animation
  editActionMenu = page.getByRole('menu');
  await expect(editActionMenu).toBeVisible({ timeout: 5000 });
}

// Click "Edit"
const editMenuItem = editActionMenu.getByRole('menuitem', { name: /^edit$/i }).first();
await expect(editMenuItem).toBeVisible({ timeout: 5000 });
await editMenuItem.click();

// Update Description
let descField = page.getByRole('textbox', { name: /description/i }).first();
if ((await descField.count()) === 0) {
  descField = page.locator('textarea').first(); // fallback
}
await expect(descField).toBeVisible({ timeout: 10000 });
await descField.fill(updatedDescription);

// Save
await page.getByRole('button', { name: /^save$/i }).click();

// Assert toast/snackbar
const successToast = page.getByText(/Document Category Master updated successfully/i).first();
await expect(successToast).toBeVisible({ timeout: 10000 });

// Close toast (best-effort)
let closeIcon = page.getByRole('button', { name: /close/i }).first();
if ((await closeIcon.count()) === 0) {
  closeIcon = page.locator('.MuiSvgIcon-root.MuiSvgIcon-fontSizeSmall.css-vh810p').first();
}
if (await closeIcon.isVisible().catch(() => false)) {
  await closeIcon.click();
}
await expect(successToast).toBeHidden({ timeout: 15000 });

console.log('✅ EDIT: Document Category Master updated successfully');


  // --- Step 7: DELETE ---
console.log('Starting delete operation...');

// Reuse the search box (fallback if it's not in scope)
let db = (typeof searchBox !== 'undefined') ? searchBox : page.getByPlaceholder(/search|filter/i).first();
if ((await db.count()) === 0) {
  db = page.locator('input[placeholder*="Search"], input[type="search"]').first();
}
await db.fill(documentCategoryName);
// if your table needs Enter to filter, uncomment:
// await page.keyboard.press('Enter');

// Re-locate the row for this record
const delRow = page.locator('tr').filter({
  has: page.getByRole('cell', { name: new RegExp(`\\b${escapeRx(documentCategoryName)}\\b`, 'i') })
}).first();
await expect(delRow).toBeVisible({ timeout: 10000 });

// Open row actions (⋮)
let delMenuOpener = delRow.locator('button[aria-haspopup="menu"]').first();
if ((await delMenuOpener.count()) === 0) {
  delMenuOpener = delRow.locator('.iconify.iconify--tabler.minimal__iconify__root.css-7cn4m5').first(); // fallback to your class
}
await expect(delMenuOpener).toBeVisible({ timeout: 5000 });
await delMenuOpener.click();

// Wait for the MUI menu (portal)
let delActionMenu = page.getByRole('menu');
try {
  await expect(delActionMenu).toBeVisible({ timeout: 3000 });
} catch {
  await delMenuOpener.click(); // retry if first click swallowed by animation
  delActionMenu = page.getByRole('menu');
  await expect(delActionMenu).toBeVisible({ timeout: 5000 });
}

// Click "Delete"
const deleteMenuItem = delActionMenu.getByRole('menuitem', { name: /^delete$/i }).first();
await expect(deleteMenuItem).toBeVisible({ timeout: 5000 });
await deleteMenuItem.click();

// Confirm in the dialog
const confirmDeleteBtn = page.getByRole('button', { name: /^delete$/i }).first();
await expect(confirmDeleteBtn).toBeVisible({ timeout: 10000 });
await confirmDeleteBtn.click();

// Verify toast/snackbar and that the row is gone
const deleteToast = page.getByText(/record deleted successfully/i).first();
await expect(deleteToast).toBeVisible({ timeout: 10000 });

// Ensure the row is removed from DOM
await expect(delRow).toHaveCount(0, { timeout: 15000 });
// or: await delRow.waitFor({ state: 'detached', timeout: 15000 });

console.log('✅ DELETE: Document Category Master record deleted successfully');

  // Step 8: Logout
  console.log('Starting logout process...');
  const snackbar = page.locator('div.MuiSnackbar-root');
  if (await snackbar.isVisible()) {
    const closeSnackbarButton = page.locator('div.MuiSnackbar-root svg[data-testid="CloseIcon"]');
    if (await closeSnackbarButton.isVisible()) {
      await closeSnackbarButton.click();
    }
  }

  await page.getByRole('button', { name: 'PU' }).click();
  const logoutMenuItem = page.getByRole('menuitem', { name: 'Log Out', exact: true });
  await expect(logoutMenuItem).toBeVisible({ timeout: 10000 });
  await expect(logoutMenuItem).toBeEnabled({ timeout: 10000 });
  await logoutMenuItem.click();

  await page.getByRole('heading', { name: 'Confirm Logout' }).click();
  await page.getByRole('button', { name: 'Logout' }).click();

  await page.waitForURL('https://hcpfrontendqa.rysun.in/', { timeout: 10000 });
  await expect(page.locator('.MuiTypography-root.MuiTypography-body2.css-1ohtyvn')).toBeVisible({ timeout: 10000 });
  console.log('✅ Successfully logged out!');

  console.log('🎉 All Document Category CRUD operations completed successfully!');
});
