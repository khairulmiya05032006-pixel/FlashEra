import { test, expect } from '@playwright/test';

test('capture Note Editor UI', async ({ page }) => {
  await page.goto('http://localhost:5174/');
  await page.waitForSelector('textarea[placeholder="Ask AI to summarize, improve, or extract tasks..."]');
  await page.screenshot({ path: 'C:/Users/Khairul/.gemini/antigravity/brain/0f838cbb-630e-47f5-bd18-a39bcd6bae4f/ai-note-editor.png', fullPage: true });
});
