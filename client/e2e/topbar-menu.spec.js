import { test } from '@playwright/test';
test.use({ storageState: 'e2e/auth.json' });
test('Topbar Dropdown', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  await page.waitForLoadState('networkidle');
  await page.click('button[aria-haspopup="true"]');
  await page.waitForSelector('#user-menu');
  await page.screenshot({ path: 'e2e/__screenshots__/phase-u1/05-topbar-menu.png', fullPage: true });
});
