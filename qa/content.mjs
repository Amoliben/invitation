/**
 * Content coverage: everything the admin can enter must be visible on the guest site.
 *
 * Every text field is filled with a unique marker per language ("EN-hero", "AM-hero", "OM-hero"),
 * every image slot with a different upload, every link/setting with a recognisable value.
 * The site is then checked in English, Amharic and Afaan Oromoo, plus edge cases:
 * text entered in one language only, multi-line text, very long words on a phone,
 * locations without coordinates, closed RSVP and switched-off sections.
 *
 * Run against a disposable server + database (see run.sh).
 */
import { readFileSync } from "node:fs";
import { ADMIN_EMAIL, ADMIN_PASSWORD, BASE as B, expect, fixture, launch, makeWebm, suite } from "./lib.mjs";

const s = suite("Content coverage: admin → site");
const b = await launch();

// ---------- admin session + media
const token = (await (await fetch(B + "/api/admin/auth/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }) })).json()).token;
const auth = { authorization: "Bearer " + token };
async function upload(files) {
  const f = new FormData();
  for (const [name, type, data] of files) f.append("files", new Blob([data], { type }), name);
  const r = await fetch(B + "/api/admin/media", { method: "POST", body: f, headers: auth });
  expect(r.ok, "upload failed " + r.status);
  return r.json();
}
const png = readFileSync(fixture("red.png"));
const SLOTS = ["hero", "envelope", "schedule", "closing", "person1", "person2", "story1", "story2", "dress1", "dress2", "poster", "gallery1", "gallery2", "gallery3", "seo"];
const imgs = Object.fromEntries((await upload(SLOTS.map((n) => [`${n}.png`, "image/png", png]))).map((m, i) => [SLOTS[i], m.url]));
const [audio] = await upload([["tone.wav", "audio/wav", readFileSync(fixture("tone.wav"))]]);
const [video] = await upload([["film.webm", "video/webm", await makeWebm(b, B + "/api/site")]]);

const L = (tag) => ({ en: `EN-${tag}`, am: `AM-${tag}`, om: `OM-${tag}` });
const LANGS = ["en", "am", "om"];
const content = {
  couple: { groom: L("groom"), bride: L("bride") },
  event: {
    date: "2027-03-14T14:30:00+03:00", // a Sunday
    timeZone: "Africa/Addis_Ababa",
    durationHours: 5,
    dateLabel: L("datelabel"),
    amDate: { weekday: "AMD-weekday", day: "AMD-day", monthYear: "AMD-monthyear" },
  },
  images: { hero: imgs.hero, envelope: imgs.envelope, scheduleBackdrop: imgs.schedule },
  music: audio.url,
  hero: { message: { en: "EN-hero-1\nEN-hero-2", am: "AM-hero-1\nAM-hero-2", om: "OM-hero-1\nOM-hero-2" } },
  invitation: { verse: L("verse"), verseRef: L("verseref"), venue: L("venue"), city: L("city"), time: L("time") },
  details: { address: L("address"), receptionTime: L("rtime"), receptionVenue: L("rvenue"), notes: L("notes") },
  schedule: [
    { title: L("sch1-title"), time: L("sch1-time"), desc: L("sch1-desc") },
    { title: L("sch2-title"), time: L("sch2-time"), desc: L("sch2-desc") },
  ],
  people: [
    { who: "bride", role: L("role-bride"), img: imgs.person1, bio: L("bio-bride") },
    { who: "groom", role: L("role-groom"), img: imgs.person2, bio: L("bio-groom") },
  ],
  story: [
    { year: L("st1-year"), title: L("st1-title"), text: L("st1-text"), img: imgs.story1 },
    { year: L("st2-year"), title: L("st2-title"), text: L("st2-text"), img: imgs.story2 },
  ],
  films: [{ title: L("film-title"), label: L("film-label"), src: video.url, poster: imgs.poster }],
  gallery: [imgs.gallery1, imgs.gallery2, imgs.gallery3].map((url) => ({ url, kind: "image" })),
  galleryPreviewCount: 2,
  dressCode: { text: L("dress"), palette: ["#123456", "#abcdef"], images: [imgs.dress1, imgs.dress2] },
  faq: [
    { q: L("faq1-q"), a: L("faq1-a") },
    { q: L("faq2-q"), a: L("faq2-a") },
    { q: L("faq-unanswered"), a: { en: "", am: "", om: "" } },
  ],
  closing: { message: L("closing"), image: imgs.closing },
  gifts: {
    message: L("giftmsg"),
    reveal: false,
    accounts: [
      { bank: L("bank1"), holder: "Holder One", number: "1000 2222 3333 4", note: L("note1") },
      { bank: L("bank2"), holder: "Holder Two", number: "0911223344", note: L("note2") },
      { bank: L("bank3"), holder: "Hidden Holder", number: "", note: L("note3") },
    ],
  },
  locations: [
    { id: "a", label: L("loc-coords"), address: L("loc-coords-addr"), query: "9.048759,38.727447", url: "https://maps.app.goo.gl/coordsLink" },
    { id: "b", label: L("loc-linkonly"), address: { en: "", am: "", om: "" }, query: "", url: "https://maps.app.goo.gl/linkOnly" },
    { id: "c", label: L("loc-addronly"), address: L("loc-addronly-addr"), query: "", url: "" },
  ],
  contact: { email: "couple@example.com", phone: "+251911000111" },
  socials: { instagram: "https://instagram.com/qa_couple", facebook: "https://facebook.com/qa_couple", telegram: "https://t.me/qa_couple" },
  guestGallery: { requireApproval: true, telegramBot: "https://t.me/qa_bot" },
  rsvp: { wishesRequireApproval: false, closed: false, allowGuests: true, maxGuests: 7 },
  seo: { title: "SEO-title-marker", description: "SEO-description-marker", image: imgs.seo },
  sections: Object.fromEntries(["countdown", "invitation", "details", "schedule", "about", "story", "films", "gallery", "marquee", "guestGallery", "rsvp", "dressCode", "faq", "gifts", "wishes", "locations", "closing"].map((k) => [k, true])),
};
const save = async (c) => {
  const r = await fetch(B + "/api/admin/content", { method: "PUT", headers: { ...auth, "content-type": "application/json" }, body: JSON.stringify(c) });
  expect(r.ok, "save failed " + r.status + " " + (await r.text()));
};
await save(content);

/** Every marker tag that must appear as visible text (each in the visitor's language). */
const TEXT_TAGS = [
  "groom", "bride", "datelabel", "hero-1", "hero-2", "verse", "verseref", "venue", "city", "time",
  "address", "rtime", "rvenue", "notes", "sch1-title", "sch1-time", "sch1-desc", "sch2-title", "sch2-time", "sch2-desc",
  "role-bride", "bio-bride", "role-groom", "bio-groom", "st1-year", "st1-title", "st1-text", "st2-year", "st2-title", "st2-text",
  "film-title", "film-label", "dress", "faq1-q", "faq1-a", "faq2-q", "faq2-a", "closing", "giftmsg", "bank1", "note1", "bank2", "note2",
  "loc-coords", "loc-coords-addr", "loc-linkonly", "loc-addronly", "loc-addronly-addr",
];

/** Opens the invitation, scrolls everything into view and expands the FAQ. */
async function openSite(lang, viewport = { width: 1280, height: 900 }) {
  const ctx = await b.newContext({ viewport });
  await ctx.addInitScript((l) => localStorage.setItem("lang", l), lang);
  const p = await ctx.newPage();
  await p.goto(B + "/");
  await p.locator("main > button").last().click();
  await p.addStyleTag({ content: "html{scroll-behavior:auto!important}" });
  for (let y = 0; y < 40000; y += 700) { await p.evaluate((v) => window.scrollTo(0, v), y); await p.waitForTimeout(25); }
  for (const btn of await p.locator("#faq h3 button").all()) await btn.click();
  await p.waitForTimeout(500);
  return { p, ctx };
}

// ---------- 1. All text, in each language
for (const lang of LANGS) {
  await s.test(`[${lang}] every text field is visible`, async () => {
    const { p, ctx } = await openSite(lang);
    // innerText reflects CSS capitals (e.g. bank names), so compare case-insensitively
    const text = (await p.evaluate(() => document.body.innerText)).toLowerCase();
    const missing = TEXT_TAGS.filter((t) => !text.includes(`${lang}-${t}`.toLowerCase()));
    // Envelope screen shows names + date label too
    await ctx.close();
    expect(!missing.length, `missing: ${missing.join(", ")}`);
    return `${TEXT_TAGS.length} fields`;
  });
}
await s.test("[en] envelope shows names and date label", async () => {
  const p = await b.newPage();
  await p.addInitScript(() => localStorage.setItem("lang", "en"));
  await p.goto(B + "/");
  const t = await p.evaluate(() => document.body.innerText);
  await p.close();
  expect(["EN-groom", "EN-bride", "EN-datelabel"].every((m) => t.includes(m)), t.slice(0, 200));
});

// ---------- 2. Dates
await s.test("Date card + invitation date follow the admin's date in each language", async () => {
  const out = {};
  for (const lang of LANGS) {
    const { p, ctx } = await openSite(lang);
    out[lang] = await p.locator("#schedule .bg-navy").first().innerText();
    out[lang + "-inv"] = await p.locator("#invitation").innerText();
    await ctx.close();
  }
  expect(/SUNDAY/i.test(out.en) && /\b14\b/.test(out.en) && /MARCH 2027/i.test(out.en), "en: " + out.en);
  const am = out.am.toLowerCase();
  expect(am.includes("amd-weekday") && am.includes("amd-day") && am.includes("amd-monthyear"), "am: " + out.am);
  expect(/DILBATA/i.test(out.om) && /BITOOTESSA 2027/i.test(out.om), "om: " + out.om);
  expect(out["en-inv"].includes("MAR 14, 2027") && out["am-inv"].includes("AM-datelabel") && out["om-inv"].includes("OM-datelabel"), "invitation dates");
});

// ---------- 3. Everything that isn't plain text (English site)
const { p, ctx } = await openSite("en");
await s.test("Every image slot is shown and loads (responsive sizes)", async () => {
  const shown = await p.evaluate(() => [...document.images].filter((i) => i.complete && i.naturalWidth > 0).map((i) => i.currentSrc || i.src));
  const want = SLOTS.filter((n) => !["seo", "gallery3", "envelope"].includes(n)); // gallery3 is behind "See all"; envelope/seo checked elsewhere
  const missing = want.filter((n) => !shown.some((src) => src.includes(imgs[n].replace(/\.png$/, ""))));
  expect(!missing.length, "not shown/loaded: " + missing.join(", "));
  return `${want.length} slots`;
});
await s.test("Gallery preview count + 'See all' shows the rest", async () => {
  const tiles = p.locator("#gallery button[aria-label^='Open image']");
  const before = await tiles.count();
  await p.locator("#gallery").getByRole("button", { name: /See all photos/ }).click();
  const after = await tiles.count();
  expect(before === 2 && after === 3, `${before} → ${after}`);
});
await s.test("Music button appears (music set)", async () => expect(await p.getByRole("button", { name: /music/i }).count(), "no music button"));
await s.test("Film: title, label, poster and video source", async () => {
  const btn = p.locator("#films").getByRole("button", { name: /EN-film-title/ });
  expect(await btn.count(), "film button missing");
  const poster = await btn.locator("img").getAttribute("src");
  expect(poster?.includes(imgs.poster.replace(/\.png$/, "")), "poster: " + poster);
  await btn.click();
  const src = await p.locator("[role=dialog] video").getAttribute("src");
  await p.keyboard.press("Escape");
  expect(src === video.url, "video src " + src);
});
await s.test("Dress code colour swatches", async () => {
  const colors = await p.locator("#dress-code li span").first().evaluate(() => [...document.querySelectorAll("#dress-code li > span:first-child")].map((e) => getComputedStyle(e).backgroundColor));
  expect(colors.includes("rgb(18, 52, 86)") && colors.includes("rgb(171, 205, 239)"), colors.join(" "));
});
await s.test("FAQ: answered questions shown, unanswered hidden", async () => {
  const t = await p.locator("#faq").innerText();
  expect(t.includes("EN-faq1-q") && t.includes("EN-faq2-a") && !t.includes("EN-faq-unanswered"), t.slice(0, 200));
});
await s.test("Gifts: always-visible mode, accounts with numbers shown, empty one hidden", async () => {
  const t = await p.locator("#gifts").innerText();
  expect(!/Send a Gift/i.test(t), "button shown although reveal=false");
  expect(t.includes("Holder One") && t.includes("1000 2222 3333 4") && t.includes("Holder Two") && !t.includes("Hidden Holder"), t);
});
await s.test("Locations: coordinates, link-only and address-only places all shown with working links", async () => {
  const cards = p.locator("#location div.rounded-2xl").filter({ has: p.getByRole("link", { name: "View on map" }) });
  expect((await cards.count()) === 3, "cards: " + (await cards.count()));
  const linkOnly = cards.filter({ hasText: "EN-loc-linkonly" });
  expect((await linkOnly.getByRole("link", { name: "View on map" }).getAttribute("href")) === "https://maps.app.goo.gl/linkOnly", "link-only view");
  expect((await linkOnly.getByRole("link", { name: "Get directions" }).getAttribute("href")) === "https://maps.app.goo.gl/linkOnly", "link-only directions");
  expect((await p.locator("#location iframe").getAttribute("src")).includes("9.048759"), "map for coordinates");
  await cards.filter({ hasText: "EN-loc-addronly" }).getByRole("button").click();
  await p.waitForTimeout(300);
  expect((await p.locator("#location iframe").getAttribute("src")).includes("EN-loc-addronly-addr"), "map for address-only place");
  const dir = await cards.filter({ hasText: "EN-loc-addronly" }).getByRole("link", { name: "Get directions" }).getAttribute("href");
  expect(dir.includes("destination=EN-loc-addronly-addr"), dir);
});
await s.test("Contact, social links and Telegram bot", async () => {
  const hrefs = await p.evaluate(() => [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")));
  const want = ["mailto:couple@example.com", "tel:+251911000111", "https://instagram.com/qa_couple", "https://facebook.com/qa_couple", "https://t.me/qa_couple", "https://t.me/qa_bot"];
  const missing = want.filter((h) => !hrefs.includes(h));
  expect(!missing.length, "missing: " + missing.join(", "));
  const t = await p.locator("footer").innerText();
  expect(t.includes("couple@example.com") && t.includes("+251911000111"), "contact text");
});
await s.test("RSVP guest limit (max 7)", async () => expect((await p.locator("#guests option").count()) === 7, "options"));
await s.test("Hero message keeps line breaks", async () => {
  const t = await p.locator("#home p").filter({ hasText: "EN-hero-1" }).innerText();
  expect(t.includes("\n"), JSON.stringify(t));
});
await s.test("Calendar invite uses the date and length (5 h)", async () => {
  await p.locator("#schedule").getByRole("button", { name: "Add to Calendar" }).click();
  const ics = decodeURIComponent(await p.locator("#schedule a[download]").getAttribute("href"));
  expect(ics.includes("DTSTART:20270314T113000Z") && ics.includes("DTEND:20270314T163000Z"), ics.slice(0, 200));
});
await s.test("Link preview uses the SEO title, description and image", async () => {
  const html = await (await fetch(B + "/")).text();
  expect(html.includes("<title>SEO-title-marker</title>") && html.includes('content="SEO-description-marker"') && html.includes("/og-image.jpg"), "head");
  const og = await fetch(B + "/og-image.jpg");
  expect(og.ok && og.headers.get("content-type") === "image/jpeg", "og image " + og.status);
});
await ctx.close();
await s.test("Envelope photo shown", async () => {
  const q = await b.newPage();
  await q.goto(B + "/");
  await q.waitForTimeout(800);
  const ok = await q.evaluate((u) => [...document.images].some((i) => (i.currentSrc || i.src).includes(u) && i.naturalWidth > 0), imgs.envelope.replace(/\.png$/, ""));
  await q.close();
  expect(ok, "envelope image");
});

// ---------- 4. Edge cases
await s.test("Text entered in one language only is still shown (falls back)", async () => {
  await save({ ...content, hero: { message: { en: "", am: "AM-only-hero", om: "" } }, closing: { ...content.closing, message: { en: "", am: "", om: "OM-only-closing" } } });
  const { p, ctx } = await openSite("en");
  const t = await p.evaluate(() => document.body.innerText);
  await ctx.close();
  expect(t.includes("AM-only-hero") && t.includes("OM-only-closing"), "fallback text not shown");
});
await s.test("Empty city / time: no stray punctuation in the invitation", async () => {
  await save({ ...content, invitation: { ...content.invitation, city: { en: "", am: "", om: "" }, time: { en: "", am: "", om: "" } } });
  const { p, ctx } = await openSite("en");
  const t = await p.locator("#invitation").innerText();
  await ctx.close();
  expect(!/,\s*\./.test(t) && !/begins at\s*\./i.test(t) && t.includes("EN-venue."), t);
});
await s.test("Very long words don't overflow a 360 px phone", async () => {
  const long = "X".repeat(140);
  const longHolder = "Y".repeat(90); // server allows up to 100 characters
  await save({ ...content, invitation: { ...content.invitation, venue: { en: long, am: long, om: long } }, details: { ...content.details, address: { en: long, am: "", om: "" } }, gifts: { ...content.gifts, accounts: [{ ...content.gifts.accounts[0], holder: longHolder }] } });
  const { p, ctx } = await openSite("en", { width: 360, height: 740 });
  const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  await ctx.close();
  expect(over <= 0, `${over}px too wide`);
});
await s.test("RSVP closed → message instead of form", async () => {
  await save({ ...content, rsvp: { ...content.rsvp, closed: true } });
  const { p, ctx } = await openSite("en");
  const t = await p.locator("#rsvp").innerText();
  const form = await p.locator("#rsvp form").count();
  const closingBtn = await p.locator("#closing").getByRole("button", { name: "RSVP Now" }).count();
  await ctx.close();
  expect(/RSVP is now closed/.test(t) && form === 0 && closingBtn === 0, t);
});
await s.test("Gifts in reveal mode → 'Send a Gift' button first", async () => {
  await save({ ...content, gifts: { ...content.gifts, reveal: true } });
  const { p, ctx } = await openSite("en");
  const before = await p.locator("#gifts").innerText();
  await p.locator("#gifts").getByRole("button", { name: /Send a Gift/ }).click();
  const after = await p.locator("#gifts").innerText();
  await ctx.close();
  expect(!before.includes("Holder One") && after.includes("Holder One"), "reveal");
});
await s.test("Switched-off sections disappear from the page and menus", async () => {
  await save({ ...content, sections: Object.fromEntries(Object.keys(content.sections).map((k) => [k, false])) });
  const { p, ctx } = await openSite("en");
  const ids = await p.evaluate(() => [...document.querySelectorAll("main section[id]")].map((s) => s.id));
  const nav = await p.locator("header nav ul").last().locator("button").allInnerTexts();
  const footer = await p.locator("footer nav button").allInnerTexts();
  await ctx.close();
  expect(ids.join() === "home" && nav.join() === "Home" && footer.join() === "Home", `sections: ${ids} | nav: ${nav} | footer: ${footer}`);
});
await save(content);

await b.close();
s.report();
