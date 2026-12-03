/** Verify hero is full-screen centered on large viewports. */
import { chromium } from "playwright-core";

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, headless: true });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
await page.goto(process.env.BASE_URL ?? "http://localhost:5173", { waitUntil: "networkidle" });
await page.getByRole("button", { name: /open invitation/i }).click();
await page.waitForTimeout(1000);

const r = await page.evaluate(() => {
  const el = document.getElementById("home");
  const b = el.getBoundingClientRect();
  const h1 = el.querySelector("h1");
  const spans = [...h1.querySelectorAll("span")];
  return {
    width: Math.round(b.width),
    height: Math.round(b.height),
    viewport: `${window.innerWidth}x${window.innerHeight}`,
    splitPanel: !!el.querySelector('[class*="md:w-[46%]"]'),
    namesOneRow: spans[0].getBoundingClientRect().y === spans[2].getBoundingClientRect().y,
  };
});
console.log(JSON.stringify(r));
await page.screenshot({ path: ".fixtures/hero-fullscreen-1920.png" });
await browser.close();
