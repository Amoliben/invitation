/** Tablet viewport + layout composition checks. */
import { chromium } from "playwright-core";

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, headless: true });

for (const size of [{ w: 768, h: 1024, name: "tablet" }, { w: 1280, h: 900, name: "desktop" }]) {
  const page = await browser.newPage({ viewport: { width: size.w, height: size.h } });
  await page.goto(process.env.BASE_URL ?? "http://localhost:5173", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /open invitation/i }).click();
  await page.waitForTimeout(1000);

  // Hero: split layout on desktop = two flex children
  const heroCols = await page.locator("#home > div.md\\:w-\\[46\\%\\]").count();
  console.log(`${size.name}: hero split panel:`, heroCols === 1 ? "yes" : "no");

  // Details: editorial numerals present (01, 02)
  const numerals = await page.locator("#details [style*='TextStroke']").count();
  console.log(`${size.name}: details outlined numerals:`, numerals >= 2 ? `yes (${numerals})` : `no (${numerals})`);

  // Story: numbered band markers
  const storyNums = await page.locator("#story [style*='TextStroke']").count();
  console.log(`${size.name}: story outlined numbers:`, storyNums >= 1 ? `yes (${storyNums})` : "no");

  // RSVP: split card left panel on desktop
  const rsvpPanel = await page.locator("#rsvp .md\\:grid-cols-\\[1fr_1\\.4fr\\]").count();
  console.log(`${size.name}: RSVP split layout:`, rsvpPanel === 1 ? "yes" : "no");

  // No sideways scroll
  const sideways = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 4);
  console.log(`${size.name}: sideways scroll:`, sideways);

  await page.screenshot({ path: `.fixtures/redesign-${size.name}.png`, fullPage: false });
  await page.close();
}

await browser.close();
console.log("done");
