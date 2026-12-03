/** Envelope: single full-screen composition, no split, photo behind. */
import { chromium } from "playwright-core";

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, headless: true });
for (const size of [{ w: 390, h: 844 }, { w: 768, h: 1024 }, { w: 1920, h: 1080 }]) {
  const page = await browser.newPage({ viewport: { width: size.w, height: size.h } });
  await page.goto(process.env.BASE_URL ?? "http://localhost:5173", { waitUntil: "networkidle" });
  const r = await page.evaluate(() => {
    const main = document.querySelector("main");
    const b = main.getBoundingClientRect();
    const names = main.querySelector("h1");
    const nb = names.getBoundingClientRect();
    return {
      fullW: Math.round(b.width),
      fullH: Math.round(b.height),
      hasSplit: !!main.querySelector('[class*="w-[42%]"]'),
      bgPhoto: !!main.querySelector("img.absolute.inset-0"),
      namesCentered: Math.abs((nb.left + nb.width / 2) - b.width / 2) < 2,
      sideways: document.documentElement.scrollWidth > document.documentElement.clientWidth + 4,
    };
  });
  console.log(`${size.w}x${size.h}:`, JSON.stringify(r));
  await page.screenshot({ path: `.fixtures/envelope-${size.w}.png` });
  await page.close();
}
await browser.close();
