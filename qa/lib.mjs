/** Shared helpers for the QA suites. */
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

export const BASE = process.env.QA_URL ?? "http://localhost:4800";
export const ADMIN_EMAIL = process.env.QA_ADMIN_EMAIL ?? "admin@example.com";
export const ADMIN_PASSWORD = process.env.QA_ADMIN_PASSWORD ?? "admin123";
export const FIXTURES = path.join(import.meta.dirname, ".fixtures");
export const fixture = (name) => path.join(FIXTURES, name);

/** Chromium: $CHROME_PATH, or the browser Playwright downloaded to ~/.cache/ms-playwright. */
export function chromePath() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const root = path.join(process.env.HOME ?? "", ".cache/ms-playwright");
  for (const d of existsSync(root) ? readdirSync(root).filter((d) => /^chromium-\d+$/.test(d)).sort().reverse() : []) {
    for (const sub of ["chrome-linux64/chrome", "chrome-linux/chrome", "chrome-mac/Chromium.app/Contents/MacOS/Chromium", "chrome-win/chrome.exe"]) {
      const p = path.join(root, d, sub);
      if (existsSync(p)) return p;
    }
  }
  throw new Error("Chromium not found. Run `npx playwright install chromium` or set CHROME_PATH.");
}

export const launch = () => chromium.launch({ executablePath: chromePath() });

/** Collects PASS/FAIL results and prints a summary; exit code 1 if anything failed. */
export function suite(title) {
  const results = [];
  return {
    async test(name, fn) {
      try {
        const note = await fn();
        results.push({ ok: true, name, note: note ?? "" });
      } catch (e) {
        results.push({ ok: false, name, note: String(e?.message ?? e).split("\n")[0].slice(0, 200) });
      }
    },
    check(name, ok, note = "") {
      results.push({ ok: !!ok, name, note });
    },
    report() {
      console.log(`\n== ${title} ==`);
      for (const r of results) console.log(`${r.ok ? "✓" : "✗"} ${r.name}${r.note ? "  — " + r.note : ""}`);
      const passed = results.filter((r) => r.ok).length;
      console.log(`\n${passed}/${results.length} passed`);
      process.exitCode = passed === results.length ? 0 : 1;
    },
  };
}

export const expect = (cond, msg) => {
  if (!cond) throw new Error(msg);
};

/** Records a real, playable 1-second WebM in the browser (no ffmpeg needed). Returns a Buffer. */
export async function makeWebm(browser, url) {
  const p = await browser.newPage();
  await p.goto(url);
  const b64 = await p.evaluate(async () => {
    const c = Object.assign(document.createElement("canvas"), { width: 320, height: 180 });
    const g = c.getContext("2d");
    const rec = new MediaRecorder(c.captureStream(15), { mimeType: "video/webm" });
    const chunks = [];
    rec.ondataavailable = (e) => chunks.push(e.data);
    rec.start();
    for (let i = 0; i < 15; i++) {
      g.fillStyle = `hsl(${i * 24},60%,50%)`;
      g.fillRect(0, 0, 320, 180);
      await new Promise((r) => setTimeout(r, 66));
    }
    rec.stop();
    await new Promise((r) => (rec.onstop = r));
    return btoa(String.fromCharCode(...new Uint8Array(await new Blob(chunks).arrayBuffer())));
  });
  await p.close();
  return Buffer.from(b64, "base64");
}
