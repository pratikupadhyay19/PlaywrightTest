import { test, expect } from '@playwright/test';
import { execSync } from 'child_process';
import path from 'path';
import fs from 'fs';

test.use({ ignoreHTTPSErrors: true });

// Increase timeout to 3 minutes for Lighthouse runs
test('HCP Login + Lighthouse audit', async ({ page, browserName }) => {
  test.setTimeout(180_000); // 3 minutes

  // Navigate & login
  await page.goto('https://hcpfrontendqa.rysun.in/');
  await page.getByRole('button', { name: 'Other Account using Username' }).click();
  await page.getByRole('textbox', { name: 'Username' }).fill('pratik');
  await page.getByRole('textbox', { name: 'Password' }).fill('Ganpati@1');
  await page.getByRole('button', { name: 'Login' }).click();
  await page.waitForLoadState('networkidle');

  // Save reports into reports/lighthouse/
  const reportsDir = path.join(process.cwd(), 'reports', 'lighthouse');
  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
  }

  const url = page.url();

  // Run Lighthouse (throttled)
  const throttledReport = path.join(
    reportsDir,
    `lighthouse-throttled-${browserName}-${Date.now()}.html`
  );
  console.log(`Running Lighthouse (throttled) → ${throttledReport}`);
  execSync(`npx lighthouse ${url} --output html --output-path "${throttledReport}" --quiet --chrome-flags="--headless"`);

  // Run Lighthouse (unthrottled)
  const unthrottledReport = path.join(
    reportsDir,
    `lighthouse-unthrottled-${browserName}-${Date.now()}.html`
  );
  console.log(`Running Lighthouse (unthrottled) → ${unthrottledReport}`);
  execSync(`npx lighthouse ${url} --output html --output-path "${unthrottledReport}" --quiet --chrome-flags="--headless" --throttling-method=provided`);

  console.log(`✅ Lighthouse reports saved in ${reportsDir}`);
});
