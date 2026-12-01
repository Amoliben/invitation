/**
 * Mobile-first audit: opens every guest view, every admin page/tab and the pop-ups at phone
 * sizes and reports
 *   - horizontal overflow (page wider than the screen)
 *   - tap targets smaller than 44×44 px (Apple / Material guideline; WCAG 2.5.8 minimum is 24)
 *   - form fields with text under 16 px (iPhone zooms the page when you tap them)
 *   - text under 12 px
 * Run against a disposable server (see run.sh). Set QA_SHOTS=1 to save screenshots to .fixtures/.
 */
import { readFileSync } from "node:fs";
import { ADMIN_EMAIL, ADMIN_PASSWORD, BASE as B, fixture, launch, suite } from "./lib.mjs";

const s = suite("Mobile-first audit");
const SIZES = [
  [360, 740],
  [390, 844],
];

// ---- sample data so lists and modals have content
const login = await (await fetch(B + "/api/admin/auth/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }) })).json();
const auth = { authorization: "Bearer " + login.token };
const f = new FormData();
f.append("files", new Blob([readFileSync(fixture("red.png"))], { type: "image/png" }), "sample-photo-with-a-long-file-name.png");
await fetch(B + "/api/admin/media", { method: "POST", body: f, headers: auth });
await fetch(B + "/api/rsvp", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: "Sample Guest With A Long Name", attending: "yes", guests: 2, phone: "0911000000", wish: "Wishing you both a lifetime of love and happiness together!" }) });
const g = new FormData();
g.append("sender", "Sample Uploader");
g.append("files", new Blob([readFileSync(fixture("red.png"))], { type: "image/png" }), "x.png");
await fetch(B + "/api/guest-uploads", { method: "POST", body: g });
const uploads = await (await fetch(B + "/api/admin/guest-uploads", { headers: auth })).json();
if (uploads[0]) await fetch(B + `/api/admin/guest-uploads/${uploads[0].id}`, { method: "PATCH", headers: { ...auth, "content-type": "application/json" }, body: '{"status":"approved"}' });
const content = await (await fetch(B + "/api/admin/content", { headers: auth })).json();
content.gifts.accounts[0].number = "1000111122223";
await fetch(B + "/api/admin/content", { method: "PUT", headers: { ...auth, "content-type": "application/json" }, body: JSON.stringify(content) });

/** Measures the current page. Only elements actually visible on screen (not inside closed menus etc.). */
function measure() {
  const W = document.documentElement.clientWidth;
  const shown = (el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.opacity !== "0" && !el.closest("[aria-hidden=true],[inert],.sr-only");
  };
  const describe = (el) => {
    const label = (el.getAttribute("aria-label") || el.innerText || el.getAttribute("placeholder") || el.getAttribute("title") || el.value || "").trim().replace(/\s+/g, " ").slice(0, 40);
    return `${el.tagName.toLowerCase()}${el.type && el.tagName === "INPUT" ? `[${el.type}]` : ""} "${label}"`;
  };
  const small = [], zoom = [], tiny = new Set();
  for (const el of document.querySelectorAll("button, a[href], input:not([type=hidden]):not([type=file]), select, textarea, summary, [role=switch], label:has(> input[type=radio])")) {
    if (!shown(el)) continue;
    // inline text links inside a sentence are exempt (WCAG 2.5.8)
    if (el.tagName === "A" && getComputedStyle(el).display === "inline" && el.closest("p")) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 44 - 0.5 || r.height < 44 - 0.5) small.push(`${describe(el)} ${Math.round(r.width)}×${Math.round(r.height)}`);
  }
  for (const el of document.querySelectorAll("input:not([type=hidden]):not([type=file]):not([type=radio]):not([type=checkbox]):not([type=color]), select, textarea")) {
    if (shown(el) && parseFloat(getComputedStyle(el).fontSize) < 16) zoom.push(`${describe(el)} ${getComputedStyle(el).fontSize}`);
  }
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const el = walker.currentNode.parentElement;
    const text = walker.currentNode.textContent.trim();
    if (!text || !el || !shown(el)) continue;
    const fs = parseFloat(getComputedStyle(el).fontSize);
    if (fs < 12) tiny.add(`"${text.slice(0, 30)}" ${fs}px`);
  }
  return { overflow: document.documentElement.scrollWidth - W, small, zoom, tiny: [...tiny] };
}

const b = await launch();
const summary = { small: new Map(), zoom: new Map(), tiny: new Map() };
const record = (view, m) => {
  for (const k of ["small", "zoom", "tiny"]) for (const item of m[k]) summary[k].set(item.replace(/ \d+×\d+$| [\d.]+px$/, ""), `${item}  @ ${view}`);
  s.check(`${view}: no horizontal overflow`, m.overflow <= 0, m.overflow > 0 ? `${m.overflow}px too wide` : "");
};

for (const [w, h] of SIZES) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  p.on("dialog", (d) => d.accept());
  const view = async (name, prep) => {
    if (prep) await prep();
    await p.waitForTimeout(350);
    record(`${w}px ${name}`, await p.evaluate(measure));
    if (process.env.QA_SHOTS) await p.screenshot({ path: fixture(`m${w}-${name.replace(/\W+/g, "_")}.png`), fullPage: false });
  };

  // ---------- guest site
  await p.goto(B + "/");
  await p.evaluate(() => localStorage.setItem("lang", "en"));
  await p.reload();
  await view("envelope");
  await p.getByRole("button", { name: /Open invitation/ }).click();
  await p.addStyleTag({ content: "html{scroll-behavior:auto!important}" });
  for (let y = 0; y < 40000; y += 700) { await p.evaluate((v) => window.scrollTo(0, v), y); await p.waitForTimeout(30); }
  await view("site (all sections)");
  await view("menu open", async () => { await p.evaluate(() => scrollTo(0, 0)); await p.getByRole("button", { name: "Open menu" }).click(); });
  await p.getByRole("button", { name: "Close menu" }).click();
  await view("language menu", () => p.getByRole("button", { name: /^Language/ }).click());
  await p.keyboard.press("Escape");
  await view("calendar dropdown", async () => { await p.locator("#schedule").scrollIntoViewIfNeeded(); await p.locator("#schedule").getByRole("button", { name: "Add to Calendar" }).click(); });
  await view("gifts revealed", async () => { await p.locator("#gifts").scrollIntoViewIfNeeded(); await p.locator("#gifts").getByRole("button", { name: /Send a Gift/ }).click(); });
  await view("faq open", async () => { await p.locator("#faq").scrollIntoViewIfNeeded(); await p.locator("#faq h3 button").first().click(); });
  await view("lightbox", async () => { await p.locator("#gallery").scrollIntoViewIfNeeded(); await p.locator("#gallery button[aria-label^='Open image']").first().click(); });
  await p.keyboard.press("Escape");
  await view("all wishes", async () => { await p.locator("#wishes").scrollIntoViewIfNeeded(); await p.locator("#wishes").getByRole("button", { name: /View all wishes/ }).click(); });
  await p.keyboard.press("Escape");
  await view("guest photos", async () => { await p.locator("#guest-gallery").scrollIntoViewIfNeeded(); await p.locator("#guest-gallery").getByRole("button", { name: /View all photos/ }).click(); });
  await p.keyboard.press("Escape");

  // ---------- admin
  await p.goto(B + "/admin");
  await view("admin login");
  await p.fill("input[type=email]", ADMIN_EMAIL);
  await p.fill("input[type=password]", ADMIN_PASSWORD);
  await p.click("button[type=submit]");
  await p.getByRole("heading", { name: "Dashboard" }).waitFor();
  await view("admin dashboard");
  await p.getByRole("link", { name: "Site content", exact: true }).click();
  const picker = p.getByLabel("Section", { exact: true });
  await picker.waitFor();
  const tabs = await picker.locator("option").allInnerTexts();
  for (const tab of tabs) {
    await view(`content: ${tab}`, async () => {
      await picker.selectOption({ label: tab });
      await p.evaluate(() => scrollTo(0, 0));
      // open every collapsed list item so its fields are measured too
      for (const d of await p.locator("details:not([open]) > summary").all()) await d.click().catch(() => {});
    });
  }
  await view("media picker", async () => {
    await picker.selectOption({ label: "General" });
    await p.getByRole("button", { name: "Choose from library" }).first().click();
  });
  await p.keyboard.press("Escape");
  for (const page of ["Media library", "RSVPs & wishes", "Guest uploads", "Account"]) {
    await view(`admin ${page}`, async () => {
      await p.evaluate(() => scrollTo(0, 0));
      await p.getByRole("link", { name: page, exact: true }).click();
      await p.waitForTimeout(500);
    });
  }
  await ctx.close();
}
await b.close();

const list = (m) => [...m.values()].sort();
s.check(`Tap targets ≥ 44×44 px`, summary.small.size === 0, summary.small.size ? `${summary.small.size} too small:\n      ` + list(summary.small).join("\n      ") : "");
s.check(`Form fields ≥ 16 px (no iPhone zoom)`, summary.zoom.size === 0, summary.zoom.size ? `${summary.zoom.size}:\n      ` + list(summary.zoom).join("\n      ") : "");
s.check(`Text ≥ 12 px`, summary.tiny.size === 0, summary.tiny.size ? `${summary.tiny.size}:\n      ` + list(summary.tiny).join("\n      ") : "");
s.report();
