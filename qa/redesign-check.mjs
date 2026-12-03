/** Quick visual + functional smoke test of the redesign. */
import { chromium } from "playwright-core";

const CHROME = process.env.CHROME_PATH;
const BASE = process.env.BASE_URL ?? "http://localhost:5173";

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors = [];
page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
page.on("console", (m) => m.type() === "error" && errors.push(`console: ${m.text()}`));

// 1. Envelope opens
await page.goto(BASE, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /open invitation/i }).click();
await page.waitForTimeout(800);

// 2. Hero visible
const heroName = await page.locator("h1").first().textContent();
console.log("hero names:", heroName?.trim());

// 3. Scroll through all sections; check nothing throws
for (const id of ["invitation", "details", "schedule", "about", "story", "gallery", "location", "rsvp", "faq", "gifts", "wishes", "closing"]) {
  const el = page.locator(`#${id}`);
  if (await el.count()) {
    await el.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
  }
}
console.log("scrolled all sections");

// 4. RSVP submission flow (form renders, validation works)
await page.locator("#rsvp").scrollIntoViewIfNeeded();
await page.getByRole("button", { name: /send rsvp/i }).click();
await page.waitForTimeout(300);
const nameError = await page.locator("#name-error").count();
console.log("empty-name validation shown:", nameError === 1);

const stamp = Date.now();
await page.fill("#name", `Redesign Test ${stamp}`);
await page.fill("#wish", "What a beautiful new design!");
await page.getByRole("button", { name: /send rsvp/i }).click();
await page.waitForTimeout(1500);
const thanks = await page.getByText(/your response has been received/i).count();
console.log("RSVP success state:", thanks === 1);

// 5. Dark mode toggle
await page.locator('button[aria-label*="dark mode" i]').first().click();
await page.waitForTimeout(400);
const isDark = await page.evaluate(() => document.documentElement.classList.contains("dark"));
console.log("dark mode toggles:", isDark);

// 6. Language switch to Amharic
await page.locator('button[aria-label*="Language" i]').first().click();
await page.waitForTimeout(300);
const amItem = page.locator('button[role="menuitemradio"]').filter({ hasText: "አማርኛ" });
if (await amItem.count()) await amItem.click();
await page.waitForTimeout(500);
const lang = await page.evaluate(() => document.documentElement.lang);
console.log("language switches:", lang);

// 7. Mobile viewport check
await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(500);
const sideways = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 4);
console.log("mobile sideways scroll:", sideways);

console.log("JS errors:", errors.length ? errors : "none");
await browser.close();
