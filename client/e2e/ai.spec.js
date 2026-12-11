import { test, expect } from '@playwright/test';

test('capture AI Prompt Box', async ({ page }) => {
  await page.goto('http://localhost:5174/');
  
  // Wait for Dashboard to render
  await page.waitForSelector('text=Dashboard (AI Test)');
  
  // Capture screenshot of the empty state
  await page.screenshot({ path: 'C:/Users/Khairul/.gemini/antigravity/brain/0f838cbb-630e-47f5-bd18-a39bcd6bae4f/ai-prompt-box-empty.png' });

  // Type error and submit to capture error state
  const errorBox = page.locator('textarea[placeholder="Type \'error\' to simulate"]').first();
  await errorBox.fill('error');
  await errorBox.press('Enter');

  await page.waitForSelector('text=Too many requests. Wait a moment.');
  await page.screenshot({ path: 'C:/Users/Khairul/.gemini/antigravity/brain/0f838cbb-630e-47f5-bd18-a39bcd6bae4f/ai-prompt-box-error.png' });
});
