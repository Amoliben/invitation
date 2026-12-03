/**
 * Server-rendered <head> tags for link previews and search engines.
 * WhatsApp/Telegram/Facebook crawlers don't run JavaScript, so the title,
 * description and preview image must be in the HTML the server sends.
 */
import type { Request } from "express";
import type { SiteContent } from "../../../shared/content.ts";
import { config } from "../config.ts";
import { isOptimisable, WIDTHS } from "./images.ts";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const baseUrl = (req: Request) => (config.publicUrl || `${req.protocol}://${req.get("host")}`).replace(/\/$/, "");

export const slugBaseUrl = (req: Request, slug: string) => `${baseUrl(req)}/${slug}`;

export function seoInfo(c: SiteContent) {
  const names = `${c.couple.groom.en} & ${c.couple.bride.en}`;
  return {
    title: c.seo.title || `${names} — Our Wedding Celebration`,
    description:
      c.seo.description ||
      `Join ${names} on ${c.event.dateLabel.en}${c.invitation.city.en ? ` in ${c.invitation.city.en}` : ""}. RSVP, explore our story, gallery and the event schedule.`,
    imageSource: c.seo.image || c.images.hero,
    names,
  };
}

/** <link rel=preload> for the welcome-screen photo (the first thing guests see), using the responsive sizes. */
function preloadEnvelope(c: SiteContent) {
  const src = c.images.envelope;
  if (!src) return "";
  if (src.startsWith("/uploads/") && isOptimisable(src)) {
    const base = src.replace(/\.(jpe?g|png|webp|avif)$/i, "");
    const set = WIDTHS.map((w) => `${base}.w${w}.webp ${w}w`).join(", ");
    return `<link rel="preload" as="image" imagesrcset="${esc(set)}" imagesizes="224px" fetchpriority="high" />`;
  }
  return `<link rel="preload" as="image" href="${esc(src)}" fetchpriority="high" />`;
}

export function headTags(c: SiteContent, req: Request, slug?: string) {
  if (req.path.endsWith("/admin") || req.path.includes("/admin/")) {
    return `<title>Wedding admin</title>\n    <meta name="robots" content="noindex, nofollow" />`;
  }
  const base = slug ? slugBaseUrl(req, slug) : baseUrl(req);
  const { title, description, imageSource, names } = seoInfo(c);
  const image = imageSource.startsWith("/uploads/") ? `${base}/og-image.jpg` : imageSource;
  const event = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: `${names}'s Wedding`,
    startDate: c.event.date,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: c.invitation.venue.en,
      address: c.details.address.en || c.invitation.city.en,
    },
    ...(image ? { image: [image] } : {}),
  };

  return [
    `<title>${esc(title)}</title>`,
    preloadEnvelope(c),
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${esc(base)}/" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(names)}" />`,
    `<meta property="og:url" content="${esc(base)}/" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    ...(image
      ? [
          `<meta property="og:image" content="${esc(image)}" />`,
          `<meta property="og:image:width" content="1200" />`,
          `<meta property="og:image:height" content="630" />`,
          `<meta property="og:image:alt" content="${esc(names)}" />`,
        ]
      : []),
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    ...(image ? [`<meta name="twitter:image" content="${esc(image)}" />`] : []),
    `<script type="application/ld+json">${JSON.stringify(event).replace(/</g, "\\u003c")}</script>`,
  ].join("\n    ");
}

/**
 * The public site content as an inline JSON data block, so the client can render immediately
 * instead of fetching /api/site first. type="application/json" is never executed, so it is
 * allowed by the Content-Security-Policy; "<" is escaped so content can't close the tag.
 */
export function siteDataTag(c: SiteContent) {
  return `<script id="site-data" type="application/json">${JSON.stringify(c).replace(/</g, "\\u003c")}</script>`;
}

/** Replaces the block between <!--seo:start--> and <!--seo:end--> in index.html. */
export const injectHead = (html: string, tags: string) => html.replace(/<!--seo:start-->[\s\S]*?<!--seo:end-->/, tags);
