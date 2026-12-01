# Wedding Invitation Site

A full wedding website with an admin panel: guests open the invitation, RSVP, leave wishes and upload
photos/videos; the couple manages all content, media and responses from `/admin`.

- **client/** — React 19 + Vite + Tailwind v4 (public site + admin panel)
- **server/** — Node 24 + Express, PostgreSQL (`pg`), file uploads on disk
- **shared/** — TypeScript types used by both

## Quick start

Requires **Node 24+** and **PostgreSQL 14+**.

```bash
# 1. Create a database (once)
createdb event_ceremony
#    or with a dedicated user:
#    psql -c "CREATE USER wedding WITH PASSWORD 'secret';"
#    psql -c "CREATE DATABASE event_ceremony OWNER wedding;"

# 2. Install and configure
npm run install:all
cp server/.env.example server/.env   # set DATABASE_URL, JWT_SECRET, admin login

# 3. Run
npm run dev                  # server on :4000, site on http://localhost:5173
```

Tables are created automatically on startup (see *Database* below).

- Site: http://localhost:5173
- Admin: http://localhost:5173/admin — sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `server/.env`
  (defaults `admin@example.com` / `admin123`; change it under **Account** after the first login).

The admin user and default content are created on the first start. After that, `.env` admin values
are not re-applied — change the password from the admin panel.

## What guests see

Envelope screen → Hero (names, date, message) → Countdown (“Just married!” after the date) → Invitation letter →
Wedding details cards → Schedule → About the couple → Love story → Films → Gallery + photo strip → Locations (map,
directions) → Dress code → RSVP → FAQ → Gifts → Wishes → Guest photo uploads → Closing invitation → Footer.

Every section can be switched off in **Admin → Site content → Sections & settings**. Sections with no content
(dress code, FAQ answers, gift accounts, reception details…) hide themselves, so nothing half-finished is shown.
Sharing buttons (WhatsApp, Telegram, copy link, native share) are in the closing section and footer.

## Languages

The site is available in **English, Amharic (አማርኛ) and Afaan Oromoo**; guests switch in the header or on the
welcome screen, and their choice is remembered. Fixed UI text lives in `client/src/config/i18n/` (one file per
language, keyed by the English text). Wedding content is edited in the admin with an EN / AM / OM input per field;
an empty translation shows the English text. Oromo dates are generated with Oromo month and weekday names.

## Images

Uploaded photos are optimised automatically (sharp): WebP copies at 640/1280/1920/2560 px are written next to the
original and the site picks the right size per device via `srcset`. Guest photos are also re-encoded to remove
EXIF metadata such as GPS location. Missing sizes for older files are generated in the background on startup.

## Link previews

WhatsApp and Telegram don't run JavaScript, so the server writes the title, description, preview image and
Event schema into the page's HTML (`server/src/lib/seo.ts`). Set them under **Site content → General → Link preview**
(defaults: names, date, hero photo). The preview image is cropped to 1200×630 at `/og-image.jpg`.
Set `PUBLIC_URL` in `server/.env` to your real domain so previews use absolute links.

## Production

```bash
npm run build    # builds the client into client/dist
npm start        # one Node process serves the site, /admin, /api and /uploads on PORT
```

`NODE_ENV=production` refuses to start without a real `JWT_SECRET`, and refuses to create the first admin
without an `ADMIN_PASSWORD` (8+ characters). Put it behind nginx/Caddy for HTTPS
and raise the proxy's body size limit for video uploads (e.g. nginx `client_max_body_size 500m;`).

**Back up** the database and `server/uploads/` (all files) — together they are the entire state:

```bash
pg_dump -Fc event_ceremony > wedding-$(date +%F).dump      # restore: pg_restore -d event_ceremony file.dump
tar czf uploads-$(date +%F).tgz -C server uploads
```

## Database

PostgreSQL, accessed with the `pg` driver through a connection pool (`server/src/db/index.ts`).

| Table | Holds |
|---|---|
| `users` | Admin accounts (scrypt password hash, `token_version` for sign-out-everywhere) |
| `settings` | `site` row: all editable site content as `jsonb` |
| `media` | Admin media library (file path, type, size) |
| `rsvps` | Guest responses, wishes and wish moderation status |
| `guest_uploads` | Photos/videos shared by guests and their moderation status |
| `schema_migrations` | Which migration files have run |

**Migrations** live in `server/src/db/migrations/*.sql` and run automatically, in order, once each,
when the server starts (guarded by an advisory lock). To change the schema, add a new file such as
`002_add_table_numbers.sql` — never edit one that has already run.

## Security & performance

- Strict headers on every response: Content-Security-Policy (scripts and fonts only from this site), no framing
  (clickjacking), nosniff, Permissions-Policy, COOP, HSTS behind HTTPS.
- Admin: scrypt-hashed password, signed tokens, sign-out-everywhere on password change, rate-limited login.
- Guests: rate-limited RSVPs and uploads, server-side validation, uploads type-checked by content (not name).
- Pages are served compressed (Brotli/gzip), fonts are self-hosted, site content is embedded in the HTML and
  cached in memory, and photos are served as responsive WebP. Lighthouse (realistic content): desktop 100,
  mobile ~90; accessibility, best practices and SEO 100.

## Testing

```bash
npm test        # = bash qa/run.sh
```

Builds the site, starts a production server on a **throwaway database** (`event_ceremony_qa`, created and
dropped automatically — your real data is never touched) and runs, in a real headless browser:

- `qa/e2e.mjs` — every guest feature (envelope, music, navigation, countdown, calendar, films, gallery,
  map, RSVP, wishes, gifts, FAQ, guest uploads, sharing, 3 languages, dark mode, mobile menu) and every admin
  page (login, content editing, media, RSVPs + CSV, moderation, password change).
- `qa/mobile.mjs` — mobile-first audit at 360 px and 390 px of every guest view, admin page/tab and pop-up:
  no sideways scrolling, tap targets ≥ 44×44 px, form fields ≥ 16 px (no iPhone zoom), text ≥ 12 px.
- `qa/content.mjs` — fills every admin field with a marker in all three languages and checks it is visible on
  the site (plus images, links, settings, one-language-only text, long words, closed RSVP, hidden sections).
- `qa/security.mjs` — auth on all admin endpoints, forged tokens, login timing, brute-force and spam limits,
  SQL injection, script injection (checked in the browser), malicious/oversized uploads, path traversal,
  response headers and Content-Security-Policy.

Needs PostgreSQL with `createdb` rights and Chromium (`npx playwright install chromium`, or set `CHROME_PATH`).

## Structure

```
shared/content.ts            Data shapes (SiteContent, RsvpRecord, Media…)

server/src/
  index.ts                   App setup: security headers, /uploads static, /api, serves client/dist
  config.ts                  Env settings
  db/index.ts                PostgreSQL pool + query helpers (many / one / exec / transaction)
  db/migrate.ts              Migration runner
  db/migrations/             Versioned SQL schema files
  db/seed.ts                 First-run admin user + default content
  defaultContent.ts          Initial site content
  lib/auth.ts                Password hashing (scrypt) + signed tokens
  lib/storage.ts             Upload handling: type whitelist, size limits, file naming
  lib/images.ts              Responsive WebP sizes, guest EXIF stripping, preview image
  lib/seo.ts                 Server-rendered <head> tags for link previews + embedded site content
  lib/repo.ts                Row mappers + load/save site content
  lib/http.ts                Errors, async handler, input validation
  middleware/                requireAdmin, rateLimit
  routes/public.ts           GET /api/site · POST /api/rsvp · GET /api/wishes · GET/POST /api/guest-uploads
  routes/admin/              auth · dashboard · content · media · rsvps · guestUploads

client/src/
  main.tsx                   Routes: /admin/* → admin panel (separate bundle), * → site
  site/SiteApp.tsx           Envelope screen → all sections (each can be toggled in admin)
  sections/                  One file per site section (Hero, Details, DressCode, Faq, Closing, …)
  components/                Shared site UI (Section, Modal, Lightbox, Img, Share, Lucide icons)
  lib/                       api client, content provider, i18n prefs, hooks, calendar
  config/i18n/               Languages (English, አማርኛ, Afaan Oromoo): UI dictionaries + Oromo date words
  admin/                     Admin shell, auth, UI kit, media picker, field editors
  admin/pages/               Dashboard · ContentEditor · MediaLibrary · Rsvps · GuestUploads · Account
```

## API

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/api/site` | – | All site content |
| POST | `/api/rsvp` | – | `{ name, attending, guests, phone, wish }` (rate-limited) |
| GET | `/api/wishes` | – | Approved wishes |
| GET | `/api/guest-uploads` | – | Approved guest photos/videos |
| POST | `/api/guest-uploads` | – | Multipart `files[]` + `sender` (rate-limited, size-limited) |
| POST | `/api/admin/auth/login` | – | `{ email, password }` → token |
| GET/PUT | `/api/admin/content` | admin | Read / save site content |
| GET/POST/DELETE | `/api/admin/media` | admin | Media library |
| GET/PATCH/DELETE | `/api/admin/rsvps` | admin | RSVPs, wish moderation, `export.csv` |
| GET/PATCH/DELETE | `/api/admin/guest-uploads` | admin | Moderation, `/:id/to-gallery` |
| GET | `/api/admin/dashboard` | admin | Stats |

Accepted uploads: JPG, PNG, WebP, GIF, AVIF, MP4, WebM, MOV, and MP3/M4A/AAC/OGG/WAV (admin only).
SVG and HTML are always rejected.
