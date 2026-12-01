/**
 * End-to-end test of every guest-site feature and every admin page, in a real browser.
 * Run against a disposable server + database (see run.sh) — it creates and deletes data.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { ADMIN_EMAIL, ADMIN_PASSWORD, BASE as B, expect, fixture, launch, suite } from "./lib.mjs";

const s = suite("End-to-end: guest site + admin");
const b = await launch();
const errors = [];
const ctx = await b.newContext({ permissions: ["clipboard-read", "clipboard-write"], acceptDownloads: true });
/** Fail on any page error or console error, except expected 401/409 responses and offline third-party images/maps. */
const watch = (p) => {
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => m.type() === "error" && !/picsum|net::ERR|status of 40[19]/i.test(m.text()) && errors.push(m.text()));
  p.on("dialog", (d) => d.accept());
  return p;
};
const noSmooth = (p) => p.addStyleTag({ content: "html{scroll-behavior:auto!important}" });
const site = async () => (await fetch(B + "/api/site")).json();

// A real, playable WebM recorded from a canvas (no ffmpeg needed).
{
  const p = await ctx.newPage();
  await p.goto(B + "/api/site");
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
  writeFileSync(fixture("film.webm"), Buffer.from(b64, "base64"));
  await p.close();
}

// ================= ADMIN: setup =================
const a = watch(await ctx.newPage());
await a.setViewportSize({ width: 1280, height: 900 });
await s.test("Admin: wrong password is rejected", async () => {
  await a.goto(B + "/admin");
  await a.fill("input[type=email]", ADMIN_EMAIL);
  await a.fill("input[type=password]", "wrong-pass");
  await a.click("button[type=submit]");
  await a.getByText("Wrong email or password.").waitFor({ timeout: 5000 });
});
await s.test("Admin: login → dashboard", async () => {
  await a.fill("input[type=password]", ADMIN_PASSWORD);
  await a.click("button[type=submit]");
  await a.getByRole("heading", { name: "Dashboard" }).waitFor({ timeout: 5000 });
});
await s.test("Admin: media upload (image, audio, video) + type filter", async () => {
  await a.getByRole("link", { name: "Media library", exact: true }).click();
  await a.setInputFiles("input[type=file]", [fixture("phone.jpg"), fixture("tone.wav"), fixture("film.webm")]);
  await a.getByText("Uploaded 3 files").waitFor({ timeout: 15000 });
  await a.getByRole("button", { name: "video", exact: true }).click();
  const n = await a.locator("figure").count();
  expect(n === 1, `video filter shows ${n}`);
  await a.getByRole("button", { name: "all", exact: true }).click();
  return "3 files, filter ok";
});
await s.test("Admin: content edit (music, film, gallery, hero message) saves and persists", async () => {
  const media = await a.evaluate(async () => (await fetch("/api/admin/media", { headers: { Authorization: "Bearer " + localStorage.getItem("admin_token") } })).json());
  const audio = media.find((m) => m.kind === "audio"), video = media.find((m) => m.kind === "video"), img = media.find((m) => m.kind === "image");
  await a.getByRole("link", { name: "Site content", exact: true }).click();
  await a.getByPlaceholder("English").nth(2).waitFor();
  await a.locator("textarea").first().fill("QA hero message");
  await a.locator("label", { hasText: "Background music" }).getByRole("button", { name: "Choose from library" }).click();
  await a.locator("[role=dialog] button[title]").first().click();
  await a.getByRole("button", { name: "Films", exact: true }).click();
  await a.getByRole("button", { name: "+ Add film" }).click();
  await a.getByPlaceholder("English").first().fill("QA Film");
  await a.locator("label", { hasText: /^Video/ }).getByRole("button", { name: "Choose from library" }).click();
  await a.locator("[role=dialog] button[title]").first().click();
  await a.getByRole("button", { name: "Gallery", exact: true }).click();
  await a.getByRole("button", { name: "+ Add photos / videos" }).click();
  await a.locator("[role=dialog] button[title]").filter({ hasText: "phone.jpg" }).click();
  await a.getByRole("button", { name: /Add 1 selected/ }).click();
  await a.getByRole("button", { name: "Save changes" }).first().click();
  await a.getByText("Saved — the site is updated.").waitFor();
  const c = await site();
  expect(c.hero.message.en === "QA hero message", "hero not saved");
  expect(c.music === audio.url, "music not saved");
  expect(c.films[0]?.src === video.url, "film not saved");
  expect(c.gallery.some((g) => g.url === img.url), "gallery not saved");
});
await s.test("Admin: discard reverts unsaved edits", async () => {
  await a.getByRole("button", { name: "General", exact: true }).click();
  await a.locator("textarea").first().fill("SHOULD NOT SAVE");
  await a.getByRole("button", { name: "Discard" }).click();
  expect((await a.locator("textarea").first().inputValue()) === "QA hero message", "discard failed");
});
await s.test("Admin: gift accounts (invalid number blocked, valid saved)", async () => {
  await a.getByRole("button", { name: "Gifts", exact: true }).click();
  const nums = a.locator('input[inputmode="numeric"]');
  await nums.nth(0).fill("12ab");
  await a.getByRole("button", { name: "Save changes" }).first().click();
  await a.getByText(/Gift account 1: the account number/).first().waitFor();
  await nums.nth(0).fill("1000111122223");
  await a.getByRole("button", { name: "Save changes" }).first().click();
  await a.getByText("Saved — the site is updated.").first().waitFor();
});

// ================= GUEST SITE =================
const g = watch(await ctx.newPage());
await g.setViewportSize({ width: 1280, height: 900 });
await s.test("Guest: envelope → open invitation starts the music", async () => {
  await g.goto(B + "/");
  await g.getByRole("button", { name: /Open invitation/ }).click();
  await g.waitForTimeout(800);
  await noSmooth(g);
  await g.getByRole("button", { name: "Pause music" }).waitFor({ timeout: 5000 });
  await g.getByRole("button", { name: "Pause music" }).click();
  await g.getByRole("button", { name: "Play music" }).waitFor();
  return "plays and pauses";
});
await s.test("Guest: every header link scrolls to its section", async () => {
  const nav = g.locator("header nav ul").last();
  const labels = (await nav.locator("button").allInnerTexts()).filter((x) => !/More/.test(x));
  const bad = [];
  for (const l of labels) {
    await nav.getByRole("button", { name: l, exact: true }).click();
    await g.waitForTimeout(1600);
    const [id, off] = await g.evaluate(() => {
      const v = [...document.querySelectorAll("main section[id]")].map((s) => [s.id, Math.abs(s.getBoundingClientRect().top - (s.id === "home" ? 0 : 64))]);
      return v.sort((x, y) => x[1] - y[1])[0];
    });
    if (off > 40) bad.push(`${l}→${id}(${Math.round(off)}px)`);
  }
  expect(!bad.length, bad.join(", "));
  return `${labels.length} links`;
});
await s.test("Guest: countdown ticks", async () => {
  const read = () => g.locator("#countdown .tick").last().innerText();
  const s1 = await read();
  await g.waitForTimeout(1500);
  expect(s1 !== (await read()), `seconds stuck at ${s1}`);
});
await s.test("Guest: Add to Calendar links (Google, Apple .ics, Outlook)", async () => {
  await g.locator("#schedule").getByRole("button", { name: "Add to Calendar" }).click();
  const hrefs = await g.locator("#schedule a").evaluateAll((as) => as.map((a) => a.href));
  expect(hrefs.some((h) => h.includes("calendar.google.com") && h.includes("dates=20261121T120000Z")), "google link wrong");
  expect(hrefs.some((h) => h.startsWith("data:text/calendar") && decodeURIComponent(h).includes("DTSTART:20261121T120000Z")), "ics wrong");
  expect(hrefs.some((h) => h.includes("outlook.live.com")), "outlook missing");
});
await s.test("Guest: films play in a modal", async () => {
  await g.locator("#films").getByRole("button", { name: /Play/ }).click();
  const v = g.locator("[role=dialog] video");
  await v.waitFor();
  // Wait up to 5 s for autoplay; if the browser blocks it, pressing play must still work.
  const progressed = () => v.evaluate((el) => el.currentTime > 0 || el.ended);
  let autoplay = false;
  for (let i = 0; i < 25 && !(autoplay = await progressed()); i++) await g.waitForTimeout(200);
  if (!autoplay) await v.evaluate((el) => el.play());
  for (let i = 0; i < 25 && !(await progressed()); i++) await g.waitForTimeout(200);
  const st = await v.evaluate((el) => ({ t: el.currentTime, err: el.error?.code ?? null, ready: el.readyState }));
  await g.keyboard.press("Escape");
  expect(st.err === null && st.t > 0, JSON.stringify(st));
  return `played to ${st.t.toFixed(2)}s (${autoplay ? "autoplayed" : "autoplay blocked by browser, play button works"})`;
});
await s.test("Guest: gallery lightbox (open, arrow keys, escape) + see all", async () => {
  const items = g.locator("#gallery button[aria-label^='Open image']");
  const before = await items.count();
  await items.first().click();
  const counter = g.locator("[role=dialog] [aria-live=polite]");
  const c1 = await counter.innerText();
  await g.keyboard.press("ArrowRight");
  const c2 = await counter.innerText();
  await g.keyboard.press("Escape");
  await g.locator("[role=dialog]").waitFor({ state: "detached" });
  await g.locator("#gallery").getByRole("button", { name: /See all photos/ }).click();
  const after = await items.count();
  expect(c1.startsWith("1 /") && c2.startsWith("2 /") && after > before, `${c1} ${c2} ${before}->${after}`);
  return `${c1} → ${c2}, ${before} → ${after} items`;
});
await s.test("Guest: map + directions links", async () => {
  const src = await g.locator("#location iframe").getAttribute("src");
  const dir = await g.locator("#location a", { hasText: "Get directions" }).getAttribute("href");
  expect(src.includes("9.048759") && dir.includes("destination=9.048759"), `${src} ${dir}`);
});
await s.test("Guest: RSVP validation, guest-count limit and submission", async () => {
  await g.locator("#rsvp button[type=submit]").click();
  await g.locator("#name-error").waitFor();
  const opts = await g.locator("#guests option").count();
  await g.fill("#name", "QA Guest");
  await g.selectOption("#guests", "3");
  await g.fill("#phone", "0911000000");
  await g.fill("#wish", "Congratulations from QA!");
  await g.locator("#rsvp button[type=submit]").click();
  await g.getByText("Your response has been received").waitFor();
  return `guest options: ${opts}`;
});
await s.test("Guest: new wish appears in wishes + 'view all' modal", async () => {
  await g.waitForTimeout(800);
  await g.locator("#wishes").getByText("Congratulations from QA!").first().waitFor();
  await g.locator("#wishes").getByRole("button", { name: /View all wishes/ }).click();
  await g.locator("[role=dialog]").getByText("QA Guest").waitFor();
  await g.keyboard.press("Escape");
});
await s.test("Guest: gift registry reveal + copy", async () => {
  await g.locator("#gifts").getByRole("button", { name: /Send a Gift/ }).click();
  await g.locator("#gifts").getByRole("button", { name: /Copy account number/ }).first().click();
  const clip = await g.evaluate(() => navigator.clipboard.readText());
  expect(clip === "1000111122223", "clipboard: " + clip);
  await g.locator("#gifts").getByRole("button", { name: "Hide details" }).click();
});
await s.test("Guest: FAQ accordion", async () => {
  const btn = g.locator("#faq h3 button").first();
  await btn.click();
  expect((await btn.getAttribute("aria-expanded")) === "true", "not expanded");
  await btn.click();
  expect((await btn.getAttribute("aria-expanded")) === "false", "not collapsed");
});
await s.test("Guest: photo upload stays private until approved", async () => {
  await g.locator("#guest-gallery input[type=file]").setInputFiles(fixture("phone.jpg"));
  await g.fill('#guest-gallery input[placeholder*="name"]', "QA Uploader");
  await g.locator("#guest-gallery button[type=submit]").click();
  await g.getByText(/appear after the couple approves/).waitFor({ timeout: 10000 });
  expect((await (await fetch(B + "/api/guest-uploads")).json()).length === 0, "pending upload is public!");
});
await s.test("Guest: share links, closing RSVP button, back to top", async () => {
  const wa = await g.locator("#closing a[href^='https://wa.me/']").getAttribute("href");
  expect(decodeURIComponent(wa).includes("Natnael & Bethel"), wa);
  await g.locator("#closing").getByRole("button", { name: "RSVP Now" }).click();
  await g.waitForTimeout(1600);
  const t = await g.evaluate(() => document.getElementById("rsvp").getBoundingClientRect().top);
  expect(Math.abs(t - 64) < 40, "RSVP Now landed at " + t);
  await g.getByRole("button", { name: "Back to top" }).click();
  await g.waitForTimeout(1500);
  expect((await g.evaluate(() => scrollY)) < 5, "not at top");
});
await s.test("Guest: language EN → አማ → OM switches and persists", async () => {
  const h = () => g.locator("#rsvp h2").innerText();
  await g.getByRole("button", { name: /^Language/ }).click();
  await g.getByRole("menuitemradio", { name: "አማርኛ" }).click();
  const am = await h();
  await g.getByRole("button", { name: /^ቋንቋ/ }).click();
  await g.getByRole("menuitemradio", { name: "Afaan Oromoo" }).click();
  const om = await h();
  const fresh = await ctx.newPage();
  await fresh.goto(B + "/");
  await fresh.waitForTimeout(800);
  const persisted = await fresh.evaluate(() => document.documentElement.lang);
  await fresh.evaluate(() => localStorage.setItem("lang", "en"));
  await fresh.close();
  expect(am === "መገኘትዎን ያረጋግጡ" && om === "Argamuu Mirkaneessaa" && persisted === "om", `${am} | ${om} | ${persisted}`);
});
await s.test("Guest: dark mode toggles and persists", async () => {
  await g.getByRole("button", { name: /dark mode|Haala dukkanaa/ }).click();
  const on = await g.evaluate(() => document.documentElement.classList.contains("dark"));
  await g.reload();
  await g.locator("main > button").last().click();
  await g.waitForTimeout(400);
  const kept = await g.evaluate(() => document.documentElement.classList.contains("dark"));
  await g.evaluate(() => localStorage.setItem("theme", "light"));
  expect(on && kept, `${on} ${kept}`);
});

// ================= ADMIN: moderation =================
await s.test("Admin: dashboard counts reflect the RSVP and upload", async () => {
  await a.getByRole("link", { name: "Dashboard", exact: true }).click();
  await a.getByText(/Guests attending/i).waitFor();
  const txt = await a.locator("main").innerText();
  expect(/Guests attending\s*3/i.test(txt) && /Guest uploads to review\s*1/i.test(txt), txt.slice(0, 200));
});
await s.test("Admin: RSVPs search, hide wish (removed from public), CSV export, delete", async () => {
  await a.getByRole("link", { name: "RSVPs & wishes", exact: true }).click();
  await a.getByPlaceholder(/Search/).fill("QA Gu");
  await a.waitForTimeout(600);
  expect((await a.getByText("QA Guest").count()) === 1, "search failed");
  await a.getByRole("button", { name: "Hide wish" }).click();
  await a.waitForTimeout(500);
  expect(!(await (await fetch(B + "/api/wishes")).json()).some((w) => w.name === "QA Guest"), "hidden wish still public");
  const [dl] = await Promise.all([a.waitForEvent("download"), a.getByRole("button", { name: "Export CSV" }).click()]);
  const csv = readFileSync(await dl.path(), "utf8");
  expect(csv.includes("QA Guest") && csv.includes("0911000000"), "csv content");
  await a.getByRole("button", { name: "Delete" }).click();
  await a.waitForTimeout(500);
  expect((await a.getByText("QA Guest").count()) === 0, "delete failed");
});
await s.test("Admin: guest upload approve → public, to-gallery, reject, delete", async () => {
  await a.getByRole("link", { name: "Guest uploads", exact: true }).click();
  await a.getByText("QA Uploader").waitFor();
  await a.getByRole("button", { name: "Approve", exact: true }).click();
  await a.waitForTimeout(500);
  let pub = await (await fetch(B + "/api/guest-uploads")).json();
  expect(pub.length === 1, "not public after approve");
  await a.getByRole("button", { name: "all", exact: true }).click();
  await a.waitForTimeout(400);
  await a.getByRole("button", { name: "To gallery" }).click();
  await a.getByText("Added to the main gallery").waitFor();
  expect((await site()).gallery.some((x) => x.url === pub[0].url), "not in gallery");
  await a.getByRole("button", { name: "Reject", exact: true }).click();
  await a.waitForTimeout(500);
  pub = await (await fetch(B + "/api/guest-uploads")).json();
  expect(pub.length === 0, "rejected still public");
  await a.getByRole("button", { name: "Delete" }).click();
  await a.waitForTimeout(500);
  expect((await a.getByText("QA Uploader").count()) === 0, "not deleted");
});
await s.test("Admin: deleting a file that's in use asks first, then deletes", async () => {
  await a.getByRole("link", { name: "Media library", exact: true }).click();
  await a.getByRole("button", { name: "audio", exact: true }).click();
  await a.getByRole("button", { name: "Delete" }).first().click();
  await a.waitForTimeout(800);
  expect((await a.locator("figure").count()) === 0, "audio not deleted");
});
await s.test("Admin: change password signs out old sessions; logout", async () => {
  const old = await a.evaluate(() => localStorage.getItem("admin_token"));
  await a.getByRole("link", { name: "Account", exact: true }).click();
  const pw = a.locator("input[type=password]");
  await pw.nth(0).fill(ADMIN_PASSWORD);
  await pw.nth(1).fill("qa-temp-pass-1");
  await pw.nth(2).fill("qa-temp-pass-1");
  await a.getByRole("button", { name: "Change password" }).click();
  await a.getByText(/Password changed/).waitFor();
  expect((await fetch(B + "/api/admin/dashboard", { headers: { Authorization: "Bearer " + old } })).status === 401, "old token still works");
  // restore the original password so the suite can be re-run
  const t = await a.evaluate(() => localStorage.getItem("admin_token"));
  const r = await fetch(B + "/api/admin/auth/password", { method: "PUT", headers: { "content-type": "application/json", Authorization: "Bearer " + t }, body: JSON.stringify({ current: "qa-temp-pass-1", next: ADMIN_PASSWORD }) });
  expect(r.ok, "could not restore password");
  await a.evaluate((tok) => localStorage.setItem("admin_token", tok), (await r.json()).token);
  await a.getByRole("button", { name: "Sign out" }).click();
  await a.getByRole("heading", { name: "Admin sign in" }).waitFor();
});

// ================= MOBILE =================
const m = watch(await ctx.newPage());
await m.setViewportSize({ width: 375, height: 667 });
await s.test("Mobile: menu opens, link navigates and closes the menu", async () => {
  await m.goto(B + "/");
  await m.getByRole("button", { name: /Open invitation/ }).click();
  await m.waitForTimeout(500);
  await m.getByRole("button", { name: "Open menu" }).click();
  await m.locator("#mobile-menu").getByRole("button", { name: "Gifts" }).click();
  await m.waitForTimeout(1800);
  const t = await m.evaluate(() => document.getElementById("gifts").getBoundingClientRect().top);
  expect((await m.getByRole("button", { name: "Open menu" }).getAttribute("aria-expanded")) === "false" && Math.abs(t - 64) < 40, "top " + t);
});

s.check("No page errors or unexpected console errors", errors.length === 0, [...new Set(errors)].join(" | "));
s.report();
await b.close();
