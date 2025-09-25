import { test, expect } from '@playwright/test';
import { execSync } from 'child_process';
import path from 'path';
import fs from 'fs';

test.use({ ignoreHTTPSErrors: true });

// ---------- Helpers ----------
async function login(page) {
  await page.goto('https://hcpfrontendqa.rysun.in/');
  await page.getByRole('button', { name: 'Other Account using Username' }).click();
  await page.getByRole('textbox', { name: 'Username' }).fill('pratik');
  await page.getByRole('textbox', { name: 'Password' }).fill('Ganpati@1');
  await page.getByRole('button', { name: 'Login' }).click();
  await page.waitForLoadState('networkidle');
}

function ensureReportsDir() {
  const reportsDir = path.join(process.cwd(), 'reports', 'lighthouse');
  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
  }
  return reportsDir;
}

function runLighthouse(url, reportPath, extraFlags = '') {
  console.log(`Running Lighthouse → ${reportPath}`);
  execSync(
    `npx lighthouse ${url} --output html --output-path "${reportPath}" --quiet --chrome-flags="--headless" ${extraFlags}`,
    { stdio: 'inherit' } // ✅ Show real-time logs
  );
}

// ---------- Test ----------
test('HCP Login + Lighthouse audit', async ({ page, browserName }) => {
  test.setTimeout(180_000); // 3 minutes

  // Step 1: Login
  await login(page);

  // Step 2: Ensure reports directory
  const reportsDir = ensureReportsDir();

  // Step 3: Run Lighthouse (throttled + unthrottled)
  const timestamp = Date.now();
  const url = page.url();

  const throttledReport = path.join(reportsDir, `lh-throttled-${browserName}-${timestamp}.html`);
  const unthrottledReport = path.join(reportsDir, `lh-unthrottled-${browserName}-${timestamp}.html`);

  runLighthouse(url, throttledReport);
  runLighthouse(url, unthrottledReport, '--throttling-method=provided');

  console.log(`✅ Lighthouse reports saved in: ${reportsDir}`);
});
