/** Verify section container widths on large screens + envelope frame. */
import { chromium } from "playwright-core";

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, headless: true });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });

// Envelope: cream frame + corner accents present
await page.goto(process.env.BASE_URL ?? "http://localhost:5173", { waitUntil: "networkidle" });
const frame = await page.evaluate(() => !!document.querySelector("main .bg-cream.p-3") && document.querySelectorAll("main .border-tan\\/70").length >= 2);
console.log("envelope framed portrait:", frame);

await page.getByRole("button", { name: /open invitation/i }).click();
await page.waitForTimeout(1000);

// Measure each section's content width
const widths = await page.evaluate(() => {
  const out = {};
  for (const el of document.querySelectorAll("section[id]")) {
    if (el.id === "home") continue; // hero is full-bleed by design
    const inner = el.querySelector(":scope > div.mx-auto") || el;
    out[el.id] = Math.round(inner.getBoundingClientRect().width);
  }
  return out;
});
console.log("section widths @1920:", JSON.stringify(widths));

const max = Math.max(...Object.values(widths).filter((w) => w < 1700));
console.log("widest non-gallery:", max, "(target ≤ 1408 = 7xl)");

await page.screenshot({ path: ".fixtures/widths-1920.png" });
await browser.close();
