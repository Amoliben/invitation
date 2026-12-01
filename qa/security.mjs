/**
 * Security checks: authentication, injection, uploads, path traversal, limits, headers,
 * and a real-browser check that injected scripts never run.
 * Run against a disposable server + database (see run.sh) — it creates data and trips rate limits.
 */
import { readdirSync, readFileSync } from "node:fs";
import { ADMIN_EMAIL, ADMIN_PASSWORD, BASE as B, fixture, launch, suite } from "./lib.mjs";

const s = suite("Security");
const json = (r) => r.json().catch(() => ({}));
const post = (path, body, h = {}) =>
  fetch(B + path, { method: "POST", headers: { "content-type": "application/json", ...h }, body: typeof body === "string" ? body : JSON.stringify(body) });
const upload = (path, files, headers = {}) => {
  const f = new FormData();
  for (const [name, type, data] of files) f.append("files", new Blob([data], { type }), name);
  return fetch(B + path, { method: "POST", body: f, headers });
};

// ---- 1. Authentication & authorization
const token = (await json(await post("/api/admin/auth/login", { email: ADMIN_EMAIL, password: ADMIN_PASSWORD }))).token;
if (!token) throw new Error("Could not sign in as admin — check QA_ADMIN_PASSWORD.");
const auth = { authorization: "Bearer " + token };
const adminRoutes = [
  ["GET", "/api/admin/dashboard"], ["GET", "/api/admin/content"], ["PUT", "/api/admin/content"], ["GET", "/api/admin/media"],
  ["POST", "/api/admin/media"], ["DELETE", "/api/admin/media/1"], ["GET", "/api/admin/rsvps"], ["GET", "/api/admin/rsvps/export.csv"],
  ["PATCH", "/api/admin/rsvps/1"], ["DELETE", "/api/admin/rsvps/1"], ["GET", "/api/admin/guest-uploads"], ["PATCH", "/api/admin/guest-uploads/1"],
  ["POST", "/api/admin/guest-uploads/1/to-gallery"], ["DELETE", "/api/admin/guest-uploads/1"], ["GET", "/api/admin/auth/me"], ["PUT", "/api/admin/auth/password"],
];
const [body, sig] = token.split(".");
const badTokens = [{}, { authorization: "Bearer garbage" }, { authorization: `Bearer ${body}.${sig.slice(0, -2)}xx` }];
const leaks = [];
for (const [m, p] of adminRoutes) for (const h of badTokens) {
  const r = await fetch(B + p, { method: m, headers: h });
  if (r.status !== 401) leaks.push(`${m} ${p} → ${r.status}`);
}
s.check(`All ${adminRoutes.length} admin endpoints reject missing / fake / tampered tokens`, !leaks.length, leaks.join(", "));
const forged = Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(body, "base64url")), sub: 2, exp: Date.now() + 1e9 })).toString("base64url") + "." + sig;
s.check("Forged token (edited user / expiry) rejected", (await fetch(B + "/api/admin/auth/me", { headers: { authorization: "Bearer " + forged } })).status === 401);
const e1 = await json(await post("/api/admin/auth/login", { email: "nobody@example.com", password: "x" }));
const e2 = await json(await post("/api/admin/auth/login", { email: ADMIN_EMAIL, password: "x" }));
s.check("Login error doesn't reveal whether the email exists", e1.error === e2.error, `${e1.error} / ${e2.error}`);
const time = async (email) => { const t = performance.now(); await post("/api/admin/auth/login", { email, password: "x" }); return performance.now() - t; };
const tUnknown = await time("nobody2@example.com"), tKnown = await time(ADMIN_EMAIL);
s.check("Login timing doesn't reveal whether the email exists", Math.abs(tUnknown - tKnown) < 40, `unknown ${tUnknown.toFixed(0)} ms vs known ${tKnown.toFixed(0)} ms`);
let limited = false;
for (let i = 0; i < 12 && !limited; i++) limited = (await post("/api/admin/auth/login", { email: ADMIN_EMAIL, password: "guess" + i })).status === 429;
s.check("Brute-force login is rate-limited (429)", limited);

// ---- 2. Injection & validation
let sqlOk = true;
for (const q of ["' OR 1=1 --", "%' UNION SELECT password_hash,1,1,1,1,1,1,1,1 FROM users --", "'; DROP TABLE rsvps; --"]) {
  const r = await fetch(B + "/api/admin/rsvps?q=" + encodeURIComponent(q), { headers: auth });
  if (r.status !== 200 || (await r.text()).includes("scrypt")) sqlOk = false;
}
for (const p of ["/api/admin/rsvps/1%20OR%201=1", "/api/admin/media/1;DROP%20TABLE%20media"]) if ((await fetch(B + p, { method: "DELETE", headers: auth })).status !== 400) sqlOk = false;
s.check("SQL injection in search / ids has no effect", sqlOk && (await fetch(B + "/api/admin/rsvps", { headers: auth })).status === 200);
const pp = await fetch(B + "/api/admin/content", { method: "PUT", headers: { ...auth, "content-type": "application/json" }, body: '{"__proto__":{"polluted":true},"constructor":{"prototype":{"polluted":true}}}' });
s.check("Prototype-pollution payload ignored", pp.status === 200 && ({}).polluted === undefined && !(await (await fetch(B + "/api/site")).text()).includes("polluted"));
const XSS = '<img src=x onerror="window.__xss=1">"><script>window.__xss=1</script>';
s.check("Script-injection RSVP accepted only as plain text", (await post("/api/rsvp", { name: XSS, attending: "yes", guests: 1, wish: XSS })).status === 201);
await post("/api/rsvp", { name: "Too many", attending: "yes", guests: 9999 });
const stored = (await json(await fetch(B + "/api/admin/rsvps?q=Too%20many", { headers: auth })))[0];
s.check("Guest count capped server-side", stored?.guests <= 20, `requested 9999 → stored ${stored?.guests}`);
s.check("RSVP input validation (enum, length)", (await post("/api/rsvp", { name: "x", attending: "maybe" })).status === 400 && (await post("/api/rsvp", { name: "x".repeat(5000), attending: "yes" })).status === 400);
await post("/api/rsvp", { name: '=HYPERLINK("http://evil")', attending: "yes" });
const csv = await (await fetch(B + "/api/admin/rsvps/export.csv", { headers: auth })).text();
s.check("CSV export neutralises spreadsheet formulas", csv.includes(`"'=HYPERLINK`) && !csv.includes(`"=HYPERLINK`));

// ---- 3. Uploads
const guestDir = process.env.QA_UPLOAD_DIR ? process.env.QA_UPLOAD_DIR + "/guest" : null;
const before = guestDir ? readdirSync(guestDir).length : 0;
s.check("SVG (can carry scripts) rejected", (await upload("/api/guest-uploads", [["evil.svg", "image/svg+xml", readFileSync(fixture("evil.svg"))]])).status === 415);
s.check("HTML disguised as PNG rejected (file content is decoded)", (await upload("/api/guest-uploads", [["evil.png", "image/png", readFileSync(fixture("evil.png"))]])).status === 415);
s.check("HTML upload rejected even for the admin", (await upload("/api/admin/media", [["page.html", "text/html", "<script>alert(1)</script>"]], auth)).status === 415);
const trav = await upload("/api/admin/media", [["../../../../etc/evil.png", "image/png", readFileSync(fixture("red.png"))]], auth);
const travUrl = (await json(trav))[0]?.url ?? "";
s.check("Path traversal in file name ignored (server picks the name)", trav.status === 201 && /^\/uploads\/media\/\d+-[0-9a-f]+\.png$/.test(travUrl), travUrl);
s.check("More than 10 files per guest upload rejected", (await upload("/api/guest-uploads", Array.from({ length: 11 }, (_, i) => [`p${i}.png`, "image/png", readFileSync(fixture("red.png"))]))).status === 400);
s.check("Oversized guest upload (101 MB) rejected", (await upload("/api/guest-uploads", [["big.jpg", "image/jpeg", readFileSync(fixture("big.jpg"))]])).status === 413);
if (guestDir) s.check("Rejected uploads leave no files behind", readdirSync(guestDir).length === before, `${before} → ${readdirSync(guestDir).length}`);

// ---- 4. Files & paths
let traversal = false;
for (const p of ["/uploads/..%2f..%2f..%2fetc%2fpasswd", "/uploads/../package.json", "/uploads/%2e%2e/%2e%2e/server/.env", "/uploads/cache/../../../server/.env"]) {
  if (/root:|JWT_SECRET|"dependencies"/.test(await (await fetch(B + p)).text())) traversal = true;
}
s.check("Path traversal via /uploads blocked", !traversal);
const up = await fetch(B + travUrl);
s.check("Uploaded files served with nosniff + sandbox CSP", up.headers.get("x-content-type-options") === "nosniff" && /sandbox/.test(up.headers.get("content-security-policy") ?? ""));

// ---- 5. Limits & information leaks
s.check("Oversized JSON body rejected (413)", (await fetch(B + "/api/admin/content", { method: "PUT", headers: { ...auth, "content-type": "application/json" }, body: JSON.stringify({ x: "a".repeat(3 * 1024 * 1024) }) })).status === 413);
const bad = await fetch(B + "/api/rsvp", { method: "POST", headers: { "content-type": "application/json" }, body: "{bad json" });
const badText = await bad.text();
s.check("Malformed JSON → clean 400 without stack trace", bad.status === 400 && !/ at |node_modules|Error:/.test(badText), badText);
s.check("Unknown API route → 404", (await fetch(B + "/api/does-not-exist")).status === 404);
let spam = false;
for (let i = 0; i < 12 && !spam; i++) spam = (await post("/api/rsvp", { name: "Spam " + i, attending: "no" })).status === 429;
s.check("RSVP spam is rate-limited (429)", spam);
s.check("No CORS headers (other websites can't read the API)", !(await fetch(B + "/api/admin/dashboard", { headers: { ...auth, origin: "https://evil.example" } })).headers.get("access-control-allow-origin"));

// ---- 6. Response headers
const H = Object.fromEntries((await fetch(B + "/")).headers);
for (const [h, want] of [
  ["x-powered-by", null], ["x-content-type-options", "nosniff"], ["referrer-policy", /strict-origin/], ["content-security-policy", /script-src 'self'.*frame-ancestors 'none'/],
  ["x-frame-options", /DENY/], ["permissions-policy", /camera=\(\)/], ["cross-origin-opener-policy", /same-origin/],
]) {
  const v = H[h];
  s.check(`Header ${h}`, want === null ? v === undefined : want instanceof RegExp ? want.test(v ?? "") : v === want, want === null ? "absent" : v ?? "(missing)");
}
s.check("Admin page is hidden from search engines", /noindex/.test(await (await fetch(B + "/admin")).text()));

// ---- 7. Browser: injected scripts never run (guest wishes + admin list) and CSP has no violations
const b = await launch();
const p = await b.newPage();
const violations = [];
let dialogs = 0;
p.on("console", (m) => /Content Security Policy|Refused to/i.test(m.text()) && violations.push(m.text()));
p.on("dialog", (d) => { dialogs++; d.dismiss(); });
await p.goto(B + "/");
await p.getByRole("button", { name: /Open invitation/ }).click();
await p.waitForTimeout(800);
await p.evaluate(() => document.getElementById("wishes")?.scrollIntoView());
await p.waitForTimeout(1500);
const guest = await p.evaluate(() => ({ ran: !!window.__xss, imgs: document.querySelectorAll("img[src='x']").length }));
await p.goto(B + "/admin");
await p.fill("input[type=email]", ADMIN_EMAIL);
await p.fill("input[type=password]", ADMIN_PASSWORD);
await p.click("button[type=submit]");
await p.getByRole("link", { name: "RSVPs & wishes", exact: true }).click();
await p.waitForTimeout(1000);
const admin = await p.evaluate(() => ({ ran: !!window.__xss, imgs: document.querySelectorAll("img[src='x']").length, text: document.body.innerText.includes("onerror") }));
s.check("Injected script never runs (guest site + admin), shown as text", !guest.ran && !admin.ran && !guest.imgs && !admin.imgs && admin.text && !dialogs);
s.check("No Content-Security-Policy violations on site or admin", violations.length === 0, violations.slice(0, 2).join(" | "));
await b.close();

s.report();
