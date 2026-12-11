import { test, expect } from '@playwright/test';

test('capture Meeting UI fast', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'mediaDevices', {
      value: {
        getUserMedia: async () => {
          const canvas = document.createElement('canvas');
          canvas.width = 640;
          canvas.height = 480;
          return canvas.captureStream(30);
        }
      },
      configurable: true
    });
  });

  await page.goto('http://localhost:5174/');
  await page.waitForTimeout(2000);
  await page.screenshot({ path: 'C:/Users/Khairul/.gemini/antigravity/brain/0f838cbb-630e-47f5-bd18-a39bcd6bae4f/ai-meeting-room-fast.png', fullPage: true });
});
