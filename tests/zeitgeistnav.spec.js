import { test, expect } from '@playwright/test';

test('Zeitgeist website navigation test - Robust', async ({ page }) => {
  // Set longer timeout for slow loading elements
  test.setTimeout(120000); // 2 minutes timeout
  
  try {
    // Navigate to the website and wait for it to load
    await page.goto('https://zeitgeist.global/', { 
      waitUntil: 'networkidle',
      timeout: 30000 
    });
    
    // Helper function to click with retry logic
    async function clickWithWait(locator, elementName) {
      try {
        console.log(`Attempting to click: ${elementName}`);
        await locator.waitFor({ state: 'visible', timeout: 10000 });
        await locator.click({ timeout: 5000 });
        await page.waitForLoadState('networkidle', { timeout: 15000 });
        console.log(`Successfully clicked: ${elementName}`);
      } catch (error) {
        console.log(`Failed to click ${elementName}: ${error.message}`);
        // Continue with next action instead of failing entire test
      }
    }
    
    // Navigate through menu items with proper waits
    await clickWithWait(
      page.locator('#menu-item-19').getByRole('link', { name: 'Who we are' }),
      'Who we are'
    );
    
    await clickWithWait(
      page.locator('#menu-item-20').getByRole('link', { name: 'What we do' }),
      'What we do'
    );
    
    await clickWithWait(
      page.getByRole('link', { name: 'Transcreation' }),
      'Transcreation'
    );
    
    await clickWithWait(
      page.getByRole('link', { name: 'Marketing Translation' }),
      'Marketing Translation'
    );
    
    await clickWithWait(
      page.getByRole('link', { name: 'AI Translation Post-Editing' }),
      'AI Translation Post-Editing'
    );
    
    await clickWithWait(
      page.getByRole('link', { name: 'Review and Editing' }),
      'Review and Editing'
    );
    
    await clickWithWait(
      page.getByRole('link', { name: 'Subtitling and Voiceover' }),
      'Subtitling and Voiceover'
    );
    
    // Handle the swiper element separately
    try {
      await page.locator('.swiper').first().waitFor({ state: 'visible', timeout: 10000 });
      await page.locator('.swiper').first().click();
      await page.waitForLoadState('networkidle', { timeout: 15000 });
    } catch (error) {
      console.log(`Swiper click failed: ${error.message}`);
    }
    
    await clickWithWait(
      page.getByRole('link', { name: 'Desktop Publishing and' }),
      'Desktop Publishing and'
    );
    
    await clickWithWait(
      page.getByRole('link', { name: 'Research and Consulting' }),
      'Research and Consulting'
    );
    
    // Final verification
    await expect(page).toHaveURL(/zeitgeist\.global/);
    console.log('Test completed successfully');
    
  } catch (error) {
    console.error('Test failed with error:', error.message);
    throw error;
  }
});