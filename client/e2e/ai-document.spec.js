import { test, expect } from '@playwright/test';

test('capture Document AI', async ({ page }) => {
  await page.goto('http://localhost:5174/');
  
  // Wait for the mock document to render and its AI button
  await page.waitForSelector('button:has(svg[data-testid="AutoFixHighIcon"])');
  
  // Click the AI Summary button
  await page.click('button:has(svg[data-testid="AutoFixHighIcon"])');

  // Wait for the dialog and prompt box
  await page.waitForSelector('textarea[placeholder="E.g. Summarize this document..."]');

  // Type a fake prompt
  await page.fill('textarea[placeholder="E.g. Summarize this document..."]', 'Please summarize this document.');
  
  await page.screenshot({ path: 'C:/Users/Khairul/.gemini/antigravity/brain/0f838cbb-630e-47f5-bd18-a39bcd6bae4f/ai-document-summary.png' });
});
