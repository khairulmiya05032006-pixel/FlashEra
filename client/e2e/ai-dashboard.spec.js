import { test, expect } from '@playwright/test';

test('capture Dashboard AI isolated', async ({ page }) => {
  await page.goto('http://localhost:5174/');
  
  await page.waitForSelector('input[aria-label="ai prompt"]');
  
  await page.fill('input[aria-label="ai prompt"]', 'Remind me to call John tomorrow');
  
  await page.screenshot({ path: 'C:/Users/Khairul/.gemini/antigravity/brain/0f838cbb-630e-47f5-bd18-a39bcd6bae4f/ai-dashboard-prompt.png' });
});
