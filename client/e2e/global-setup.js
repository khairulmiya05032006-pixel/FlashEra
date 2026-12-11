import { chromium } from "@playwright/test";
import fs from "fs";

export default async function globalSetup() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto("http://localhost:5173/login");
  await page.waitForSelector("input[type=email]", { timeout: 15000 });
  await page.fill("input[type=email]", "pw@flashera.test");
  await page.fill("input[type=password]", "PW_test_123!");
  await page.click("button[type=submit]");
  // Wait for any URL that is NOT /login
  await page.waitForFunction(
    () => !window.location.href.includes("/login"),
    { timeout: 20000 }
  );
  fs.mkdirSync("e2e/__screenshots__/phase-u1", { recursive: true });
  await page.context().storageState({ path: "e2e/auth.json" });
  console.log("Auth saved. URL:", page.url());
  await browser.close();
}
