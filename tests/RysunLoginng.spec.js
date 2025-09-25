import 'dotenv/config';
import { test, expect } from '@playwright/test';

test('login (env-driven, compact)', async ({ page }) => {
  const BASE_URL = process.env.BASE_URL || 'https://rysunintranetrevampwebsitestage.rysun.in:9090/intranet';
  const USER = process.env.LOGIN_USER || '';
  const PASS = process.env.LOGIN_PASS || '';

  if (!BASE_URL) throw new Error('BASE_URL is not set');

  await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });

  // Open Others/More if present (no error if missing)
  const maybeClick = async (loc) => {
    try { if (await loc.first().isVisible()) await loc.first().click({ timeout: 3000 }); } catch {}
  };
  await maybeClick(page.getByRole('link', { name: /others|more/i }));
  await maybeClick(page.locator('[data-testid="nav-others"], a:has-text("Others")'));

  // Open the login form (button or link; "Login" or "Sign in")
  const loginOpen = page.locator(':is(button,a):has-text("Login"), :is(button,a):has-text("Sign in")').first();
  await loginOpen.waitFor({ state: 'visible', timeout: 10000 });
  await loginOpen.click();

  // Fill username & password (robust textbox selectors)
  const userBox = page.locator('input[autocomplete="username"], input[name*="user" i], input[placeholder*="user" i], input[placeholder*="email" i]').first();
  const passBox = page.locator('input[type="password"], input[name*="pass" i], input[placeholder*="password" i]').first();

  await userBox.fill(USER, { timeout: 8000 });
  await passBox.fill(PASS, { timeout: 8000 });

  // Submit (reuse same Login/Sign in control)
  const loginSubmit = page.locator(':is(button,a):has-text("Login"), :is(button,a):has-text("Sign in")').first();
  await Promise.all([
    page.waitForLoadState('networkidle'),
    loginSubmit.click()
  ]);

  // Minimal success check (swap with a stable post-login indicator if you have one)
  await expect(page).not.toHaveURL(/login|signin/i, { timeout: 15000 });
});
