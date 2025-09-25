import { test, expect } from '@playwright/test';

test('Exit Reason Master CRUD Operations', async ({ page }) => {
  const exitReasonName = 'exit220925';
  const originalDescription = 'exit reason desc';
  const updatedDescription = 'exit reason desc updated';

  // Step 1: Login
  await page.goto('https://hcpfrontendqa.rysun.in/');
  await page.getByRole('button', { name: 'Other Account using Username' }).click();
  await page.getByRole('textbox', { name: 'Username' }).fill('pratik');
  await page.getByRole('textbox', { name: 'Password' }).fill('Ganpati@7');
  await page.getByRole('button', { name: 'Login' }).click();
  await page.waitForLoadState('networkidle');

  // Step 2: Navigate to Exit Reason Master
  await page.getByRole('link', { name: 'Masters' }).click();
  await page.getByRole('heading', { name: 'Client Management' }).click();
  await page.getByRole('button', { name: 'Exit Reason' }).click();
  await page.waitForLoadState('networkidle');

  // Step 3: CREATE
  console.log('Creating new Exit Reason...');
  await page.getByRole('button', { name: 'Add' }).click();
  await page.waitForLoadState('networkidle');

  try {
    await page.getByRole('textbox', { name: 'Exit Reason Name' }).fill(exitReasonName);
  } catch {
    await page.locator('input').first().fill(exitReasonName);
  }

  try {
    await page.getByRole('textbox', { name: 'Description' }).fill(originalDescription);
  } catch {
    await page.locator('textarea').first().fill(originalDescription);
  }

  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('Exit Reason Master created successfully')).toBeVisible({ timeout: 10000 });
  console.log('✅ CREATE: Exit Reason Master created successfully');
  await page.waitForTimeout(2000);

  // Step 4: SEARCH
  const searchBox = page.locator('input[placeholder*="Search"], input[type="search"]').first();
  await searchBox.fill(exitReasonName);
  await expect(searchBox).toBeVisible({ timeout: 10000 });

  // Step 5: VIEW
  console.log('Viewing Exit Reason record...');
  const escapeRx = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const row = page.locator('tr').filter({
    has: page.getByRole('cell', { name: new RegExp(`\\b${escapeRx(exitReasonName)}\\b`, 'i') })
  }).first();
  await expect(row).toBeVisible({ timeout: 10000 });

  let menuOpener = row.locator('button[aria-haspopup="menu"]').first();
  if ((await menuOpener.count()) === 0) {
    menuOpener = row.locator('.iconify.iconify--tabler.minimal__iconify__root.css-7cn4m5').first();
  }
  await expect(menuOpener).toBeVisible({ timeout: 5000 });
  await menuOpener.click();

  let menu = page.getByRole('menu');
  try {
    await expect(menu).toBeVisible({ timeout: 3000 });
  } catch {
    await menuOpener.click();
    menu = page.getByRole('menu');
    await expect(menu).toBeVisible({ timeout: 5000 });
  }

  const viewItem = menu.getByRole('menuitem', { name: /^view$/i }).first();
  await expect(viewItem).toBeVisible({ timeout: 5000 });
  await viewItem.click();

  await expect(page.getByRole('button', { name: /back to list/i })).toBeVisible({ timeout: 10000 });
  console.log('✅ Successfully reached view page');
  await page.getByRole('button', { name: /back to list/i }).click();

  // Step 6: EDIT
  console.log('Editing Exit Reason record...');
  await searchBox.fill(exitReasonName);

  const editRow = page.locator('tr').filter({
    has: page.getByRole('cell', { name: new RegExp(`\\b${escapeRx(exitReasonName)}\\b`, 'i') })
  }).first();
  await expect(editRow).toBeVisible({ timeout: 10000 });

  let editMenuOpener = editRow.locator('button[aria-haspopup="menu"]').first();
  if ((await editMenuOpener.count()) === 0) editMenuOpener = editRow.locator('.iconify.iconify--tabler.minimal__iconify__root.css-7cn4m5').first();
  await editMenuOpener.click();

  let editActionMenu = page.getByRole('menu');
  try {
    await expect(editActionMenu).toBeVisible({ timeout: 3000 });
  } catch {
    await editMenuOpener.click();
    editActionMenu = page.getByRole('menu');
    await expect(editActionMenu).toBeVisible({ timeout: 5000 });
  }

  const editMenuItem = editActionMenu.getByRole('menuitem', { name: /^edit$/i }).first();
  await editMenuItem.click();

  let descField = page.getByRole('textbox', { name: /description/i }).first();
  if ((await descField.count()) === 0) descField = page.locator('textarea').first();
  await descField.fill(updatedDescription);

  await page.getByRole('button', { name: /^save$/i }).click();

  const successToast = page.getByText(/Exit Reason Master updated successfully/i).first();
  await expect(successToast).toBeVisible({ timeout: 10000 });

  let closeIcon = page.locator('.MuiSvgIcon-root.MuiSvgIcon-fontSizeSmall.css-vh810p').first();
  if (await closeIcon.isVisible().catch(() => false)) await closeIcon.click();
  await expect(successToast).toBeHidden({ timeout: 15000 });
  console.log('✅ EDIT: Exit Reason Master updated successfully');

  // Step 7: DELETE
  console.log('Starting delete operation...');
  await searchBox.fill(exitReasonName);

  const delRow = page.locator('tr').filter({
    has: page.getByRole('cell', { name: new RegExp(`\\b${escapeRx(exitReasonName)}\\b`, 'i') })
  }).first();
  await expect(delRow).toBeVisible({ timeout: 10000 });

  let delMenuOpener = delRow.locator('button[aria-haspopup="menu"]').first();
  if ((await delMenuOpener.count()) === 0) delMenuOpener = delRow.locator('.iconify.iconify--tabler.minimal__iconify__root.css-7cn4m5').first();
  await delMenuOpener.click();

  let delActionMenu = page.getByRole('menu');
  try { await expect(delActionMenu).toBeVisible({ timeout: 3000 }); } catch { await delMenuOpener.click(); delActionMenu = page.getByRole('menu'); await expect(delActionMenu).toBeVisible({ timeout: 5000 }); }

  const deleteMenuItem = delActionMenu.getByRole('menuitem', { name: /^delete$/i }).first();
  await deleteMenuItem.click();

  const confirmDeleteBtn = page.getByRole('button', { name: /^delete$/i }).first();
  await confirmDeleteBtn.click();

  const deleteToast = page.getByText(/record deleted successfully/i).first();
  await expect(deleteToast).toBeVisible({ timeout: 10000 });
  await expect(delRow).toHaveCount(0, { timeout: 15000 });
  console.log('✅ DELETE: Exit Reason Master record deleted successfully');

  // Step 8: Logout
  console.log('Starting logout process...');
  const snackbar = page.locator('div.MuiSnackbar-root');
  if (await snackbar.isVisible()) {
    const closeSnackbarButton = page.locator('div.MuiSnackbar-root svg[data-testid="CloseIcon"]');
    if (await closeSnackbarButton.isVisible()) await closeSnackbarButton.click();
  }

  await page.getByRole('button', { name: 'PU' }).click();
  const logoutMenuItem = page.getByRole('menuitem', { name: 'Log Out', exact: true });
  await logoutMenuItem.click();
  await page.getByRole('heading', { name: 'Confirm Logout' }).click();
  await page.getByRole('button', { name: 'Logout' }).click();

  await page.waitForURL('https://hcpfrontendqa.rysun.in/', { timeout: 10000 });
  await expect(page.locator('.MuiTypography-root.MuiTypography-body2.css-1ohtyvn')).toBeVisible();
  console.log('✅ Successfully logged out!');

  console.log('🎉 All Exit Reason CRUD operations completed successfully!');
});
