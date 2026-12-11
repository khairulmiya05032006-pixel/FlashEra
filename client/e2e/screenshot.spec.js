import { test } from "@playwright/test";
import path from "path";
import fs from "fs";

const DIR = path.join(import.meta.dirname, "__screenshots__", "phase-u1");
fs.mkdirSync(DIR, { recursive: true });

async function snap(page, name) {
  await page.waitForLoadState("networkidle");
  await page.screenshot({ path: path.join(DIR, `${name}.png`), fullPage: false });
  console.log("SAVED:", name + ".png");
}

test.use({ storageState: "e2e/auth.json" });

test("01 Dashboard /", async ({ page }) => {
  await page.goto("/");
  await snap(page, "01-dashboard");
});

test("02 Tasks /tasks", async ({ page }) => {
  await page.goto("/tasks");
  await snap(page, "02-tasks");
});

test("03 Notes /notes", async ({ page }) => {
  await page.goto("/notes");
  await snap(page, "03-notes");
});

test("04 Calendar /calendar", async ({ page }) => {
  await page.goto("/calendar");
  await snap(page, "04-calendar");
});

test("05 Meetings /meetings", async ({ page }) => {
  await page.goto("/meetings");
  await snap(page, "05-meetings");
});

test("06 Documents /documents", async ({ page }) => {
  await page.goto("/documents");
  await snap(page, "06-documents");
});
