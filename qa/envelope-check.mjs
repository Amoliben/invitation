/** Verify the envelope renders names correctly and Amharic dictionary strings apply. */
import { chromium } from "playwright-core";

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto(process.env.BASE_URL ?? "http://localhost:5173", { waitUntil: "networkidle" });

// Envelope heading structure
const h1 = await page.locator("h1").first().textContent();
console.log("envelope h1:", h1?.replace(/\s+/g, " ").trim());
const hasWeddingOf = await page.getByText(/wedding of/i).count();
console.log("eyebrow 'The wedding of' present:", hasWeddingOf === 1);

// Switch to Amharic on the envelope and confirm translated UI
await page.getByRole("radio").filter({ hasText: "አማርኛ" }).click();
await page.waitForTimeout(400);
const inviteAm = await page.getByText("ተጋብዘዋል").count();
console.log("Amharic 'You're invited':", inviteAm >= 1);

// Open and confirm Amharic persists
await page.getByRole("button", { name: /ግብዣውን ይክፈቱ|open invitation/i }).click();
await page.waitForTimeout(800);
const lang = await page.evaluate(() => document.documentElement.lang);
console.log("lang after open:", lang);
await browser.close();
