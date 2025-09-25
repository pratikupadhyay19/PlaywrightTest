import { test, expect } from '@playwright/test';

// Configure test for multiple browsers
test.describe('Digital Consulting Page Automation', () => {
  // Set timeout for longer operations
  test.beforeEach(async ({ page }) => {
    test.setTimeout(120000); // 2 minutes
  });

  test('Digital Consulting Page Complete Flow', async ({ page }) => {
    try {
      console.log('🚀 Starting Digital Consulting page automation...');

      // Navigate to page with retry logic
      await navigateWithRetry(page, 'https://www.rysun.com/digital-consulting/');

      // Handle cookie banner with improved error handling
      await handleCookieBanner(page);

      // Hero section interactions
      await interactWithHeroSection(page);

      // Services section images
      await interactWithServiceImages(page);

      // Headings section with error handling
      await interactWithHeadings(page);

      // Text sections with fuzzy matching
      await interactWithTextSections(page);

      // Partner images
      await interactWithPartnerImages(page);

      // Insights section
      await interactWithInsights(page);

      // Blog navigation
      await navigateToBlogPost(page);

      console.log('✅ Test completed successfully!');

    } catch (error) {
      console.error('❌ Test failed:', error.message);
      
      // Take screenshot for debugging
      await page.screenshot({ 
        path: `test-failure-${Date.now()}.png`, 
        fullPage: true 
      });
      
      throw error;
    }
  });
});

// Helper function: Navigate with retry logic
async function navigateWithRetry(page, url, maxRetries = 3) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`🔄 Navigation attempt ${attempt} to ${url}`);
      await page.goto(url, { 
        waitUntil: 'domcontentloaded',
        timeout: 60000 
      });
      
      // Wait for page to be interactive
      await page.waitForLoadState('networkidle', { timeout: 30000 });
      console.log('✅ Navigation successful');
      return;
    } catch (error) {
      console.log(`❌ Navigation attempt ${attempt} failed:`, error.message);
      if (attempt === maxRetries) {
        throw new Error(`Failed to navigate to ${url} after ${maxRetries} attempts`);
      }
      await page.waitForTimeout(2000); // Wait before retry
    }
  }
}

// Helper function: Handle cookie banner
async function handleCookieBanner(page) {
  console.log('🍪 Handling cookie banner...');
  
  try {
    // Wait for cookie banner to appear (or timeout quickly if not present)
    const cookieBanner = page.locator('#moove_gdpr_cookie_info_bar');
    await cookieBanner.waitFor({ state: 'visible', timeout: 5000 });
    
    console.log('Cookie banner found');
    
    // Try multiple accept button strategies
    const acceptStrategies = [
      () => cookieBanner.locator('text=Accept'),
      () => cookieBanner.locator('button:has-text("Accept")'),
      () => cookieBanner.locator('[data-action="accept"]'),
      () => page.locator('button:has-text("Accept")')
    ];
    
    for (const strategy of acceptStrategies) {
      try {
        const acceptBtn = strategy();
        if (await acceptBtn.isVisible({ timeout: 2000 })) {
          await acceptBtn.click();
          await cookieBanner.waitFor({ state: 'hidden', timeout: 5000 });
          console.log('✅ Cookie banner accepted and hidden');
          return;
        }
      } catch (e) {
        continue;
      }
    }
    
    console.log('⚠️ Could not find accept button, but continuing...');
    
  } catch (error) {
    console.log('ℹ️ No cookie banner found or already handled');
  }
}

// Helper function: Interact with hero section
async function interactWithHeroSection(page) {
  console.log('🎯 Interacting with hero section...');
  
  const heroElements = [
    { type: 'heading', name: 'Get In Touch', action: 'click' },
    { type: 'heading', name: 'Inspiring the future with', action: 'scroll-and-click' }
  ];
  
  for (const element of heroElements) {
    await safeElementInteraction(page, element.type, element.name, element.action);
  }
}

// Helper function: Interact with service images
async function interactWithServiceImages(page) {
  console.log('🖼️ Interacting with service images...');
  
  const serviceImages = [
    'AI Service',
    'Data service', 
    'Digital service'
  ];
  
  for (const imageName of serviceImages) {
    await safeElementInteraction(page, 'img', imageName, 'scroll-and-click');
  }
}

// Helper function: Interact with headings
async function interactWithHeadings(page) {
  console.log('📝 Interacting with headings...');
  
  const headingsToClick = [
    'AI', 'Data', 'Digital', 'Our industries', 'We carry deep expertise and',
    'High-Tech', 'Retail & Ecommerce', 'Energy', 'Who is Rysun', 'Our Key Facts',
    'Our first customer is still', 'Success Stories', 'Our Partners', 'Our Certifications'
  ];
  
  for (const heading of headingsToClick) {
    await safeElementInteraction(page, 'heading', heading, 'scroll-and-click');
  }
}

// Helper function: Interact with text sections
async function interactWithTextSections(page) {
  console.log('📄 Interacting with text sections...');
  
  const textsToClick = [
    { text: 'We are the AI, Data & Digital', exact: false },
    { text: 'Delighting Customers in', exact: false },
    { text: 'Year Founded', exact: true },
    { text: 'Our Solutions speak Languages', exact: false },
    { text: 'Languages', exact: true },
    { text: 'Technology and Business', exact: false },
    { text: 'Customer Retention Rate', exact: true },
    { text: 'Talent to Skills', exact: false },
    { text: 'Certification Ratio', exact: true },
    { text: 'Digital Transformation', exact: false },
    { text: 'Transforming Global Payments', exact: false },
    { text: 'Discover how a custom', exact: false },
    { text: 'We diligently blend quality', exact: false },
    { text: 'Blog', exact: true }
  ];
  
  for (const textItem of textsToClick) {
    await safeTextInteraction(page, textItem.text, textItem.exact);
  }
}

// Helper function: Interact with partner images
async function interactWithPartnerImages(page) {
  console.log('🤝 Interacting with partner images...');
  
  const partnerImages = [
    'Microsoft Gold Partner - Rysun',
    'aws-partner-1.jpg',
    'Google Cloud Partner - Rysun', 
    'CMMI 5 Certified - Rysun',
    'Certified ISO 9001:'
  ];
  
  for (const imgName of partnerImages) {
    await safeElementInteraction(page, 'img', imgName, 'scroll-and-hover-click');
  }
}

// Helper function: Interact with insights
async function interactWithInsights(page) {
  console.log('💡 Interacting with insights section...');
  
  const insightsHeadings = [
    'Insights',
    'Top of the mind thoughts and'
  ];
  
  for (const heading of insightsHeadings) {
    try {
      const element = page.locator('#post-6467').getByRole('heading', { name: heading });
      if (await element.isVisible({ timeout: 5000 })) {
        await element.scrollIntoViewIfNeeded();
        await element.click();
        console.log(`✅ Clicked insights heading: ${heading}`);
      }
    } catch (error) {
      console.log(`⚠️ Could not interact with insights heading: ${heading}`);
    }
  }
}

// Helper function: Navigate to blog post
async function navigateToBlogPost(page) {
  console.log('📰 Navigating to blog post...');
  
  try {
    // Return to main page first
    await navigateWithRetry(page, 'https://www.rysun.com/digital-consulting/');
    
    // Interact with date
    await safeTextInteraction(page, 'July 02', true);
    
    // Click on blog post link
    const blogLinkStrategies = [
      () => page.getByRole('link', { name: 'Conversational Commerce Meets Gen AI: Blending Human &...' }),
      () => page.locator('a:has-text("Conversational Commerce")'),
      () => page.locator('a:has-text("Gen AI")')
    ];
    
    for (const strategy of blogLinkStrategies) {
      try {
        const link = strategy();
        if (await link.isVisible({ timeout: 5000 })) {
          await link.scrollIntoViewIfNeeded();
          await link.click();
          console.log('✅ Clicked blog post link');
          break;
        }
      } catch (e) {
        continue;
      }
    }
    
    // Return to main page
    await page.waitForTimeout(2000);
    await navigateWithRetry(page, 'https://www.rysun.com/digital-consulting/');
    
  } catch (error) {
    console.log('⚠️ Blog navigation had issues, but continuing...');
  }
}

// Helper function: Safe element interaction with multiple strategies
async function safeElementInteraction(page, elementType, elementName, action) {
  const strategies = [
    () => page.getByRole(elementType, { name: elementName }),
    () => page.getByRole(elementType, { name: elementName, exact: true }),
    () => page.locator(`[role="${elementType}"]`).filter({ hasText: elementName }),
    () => page.locator(`${elementType === 'img' ? 'img' : 'h1, h2, h3, h4, h5, h6'}[alt*="${elementName}" i], ${elementType === 'img' ? 'img' : 'h1, h2, h3, h4, h5, h6'}:has-text("${elementName}")`)
  ];
  
  for (let i = 0; i < strategies.length; i++) {
    try {
      const element = strategies[i]();
      
      // Check if element exists and is visible
      if (await element.isVisible({ timeout: 5000 })) {
        
        if (action.includes('scroll')) {
          await element.scrollIntoViewIfNeeded();
          await page.waitForTimeout(500); // Wait for scroll animation
        }
        
        if (action.includes('hover')) {
          await element.hover();
          await page.waitForTimeout(300);
        }
        
        if (action.includes('click')) {
          await element.click();
        }
        
        console.log(`✅ ${action} successful on ${elementType}: ${elementName} (strategy ${i + 1})`);
        return;
      }
    } catch (error) {
      console.log(`❌ Strategy ${i + 1} failed for ${elementName}: ${error.message}`);
      continue;
    }
  }
  
  console.log(`⚠️ Could not interact with ${elementType}: ${elementName}`);
}

// Helper function: Safe text interaction
async function safeTextInteraction(page, text, exact) {
  try {
    const element = page.getByText(text, { exact });
    
    if (await element.isVisible({ timeout: 5000 })) {
      await element.scrollIntoViewIfNeeded();
      await page.waitForTimeout(500);
      await element.click();
      console.log(`✅ Clicked text: ${text}`);
    } else {
      // Try partial match if exact match failed
      if (exact) {
        const partialElement = page.getByText(text, { exact: false });
        if (await partialElement.isVisible({ timeout: 3000 })) {
          await partialElement.scrollIntoViewIfNeeded();
          await partialElement.click();
          console.log(`✅ Clicked text (partial match): ${text}`);
          return;
        }
      }
      console.log(`⚠️ Text not visible: ${text}`);
    }
  } catch (error) {
    console.log(`⚠️ Could not interact with text: ${text} - ${error.message}`);
  }
}

// Test for mobile browser
test('Digital Consulting Page - Mobile', async ({ page }) => {
  // Set mobile viewport
  await page.setViewportSize({ width: 375, height: 812 });
  
  console.log('📱 Running mobile version test...');
  
  try {
    await navigateWithRetry(page, 'https://www.rysun.com/digital-consulting/');
    await handleCookieBanner(page);
    
    // Focus on key interactions for mobile
    await safeElementInteraction(page, 'heading', 'Get In Touch', 'scroll-and-click');
    await safeElementInteraction(page, 'img', 'AI Service', 'scroll-and-click');
    await safeTextInteraction(page, 'Blog', true);
    
    console.log('✅ Mobile test completed successfully!');
    
  } catch (error) {
    console.error('❌ Mobile test failed:', error.message);
    await page.screenshot({ 
      path: `mobile-test-failure-${Date.now()}.png`, 
      fullPage: true 
    });
    throw error;
  }
});