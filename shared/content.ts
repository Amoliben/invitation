/**
 * Shared data shapes between the server (API + database) and the client (site + admin).
 * Keep this file dependency-free: it is imported by both Node and Vite.
 */

/** Translated text: English, Amharic and Afaan Oromoo. An empty translation falls back to English. */
export interface L {
  en: string;
  am: string;
  om: string;
}

export type MediaKind = "image" | "video" | "audio";

export interface MediaRef {
  url: string;
  kind: MediaKind;
}

export const SECTION_KEYS = [
  "countdown",
  "invitation",
  "details",
  "schedule",
  "about",
  "story",
  "films",
  "gallery",
  "marquee",
  "guestGallery",
  "rsvp",
  "dressCode",
  "faq",
  "gifts",
  "wishes",
  "locations",
  "closing",
] as const;
export type SectionKey = (typeof SECTION_KEYS)[number];

export type ThemeKey = "champagne" | "rose" | "emerald" | "sapphire" | "noir" | "terracotta"
  | "lavender" | "blush" | "midnight" | "gold" | "sage" | "crimson";

export type DarkModeOption = "auto" | "light" | "dark";

export interface SiteContent {
  couple: { groom: L; bride: L };
  /** Site color theme — see client/src/index.css [data-theme] blocks. */
  theme: ThemeKey;
  event: {
    /** ISO date-time with offset, e.g. 2026-11-21T15:00:00+03:00 */
    date: string;
    timeZone: string;
    durationHours: number;
    dateLabel: L;
    /** Amharic date card text (English is derived from `date`). */
    amDate: { weekday: string; day: string; monthYear: string };
  };
  images: { hero: string; envelope: string; scheduleBackdrop: string };
  music: string;
  hero: { message: L };
  invitation: { verse: L; verseRef: L; venue: L; city: L; time: L };
  /** Event details cards. Empty fields are hidden on the site. */
  details: { address: L; receptionTime: L; receptionVenue: L; notes: L };
  schedule: { title: L; time: L; desc: L }[];
  people: { who: "bride" | "groom"; role: L; img: string; bio: L }[];
  story: { year: L; title: L; text: L; img: string }[];
  films: { title: L; label: L; src: string; poster: string }[];
  gallery: MediaRef[];
  galleryPreviewCount: number;
  dressCode: { text: L; palette: string[]; images: string[] };
  /** Questions with an empty English answer are hidden on the site. */
  faq: { q: L; a: L }[];
  closing: { message: L; image: string };
  gifts: {
    /** Intro text under the heading. */
    message: L;
    /** true: accounts appear after tapping "Send a Gift"; false: always visible. */
    reveal: boolean;
    accounts: GiftAccount[];
  };
  locations: { id: string; label: L; address: L; query: string; url: string }[];
  contact: { email: string; phone: string };
  socials: { instagram: string; facebook: string; telegram: string };
  guestGallery: { requireApproval: boolean; telegramBot: string };
  rsvp: { wishesRequireApproval: boolean; closed: boolean; allowGuests: boolean; maxGuests: number };
  /** Link previews (WhatsApp, Telegram, Facebook). Empty values fall back to names/date/hero. */
  seo: { title: string; description: string; image: string };
  sections: Record<SectionKey, boolean>;
}

/** A bank account or mobile-money wallet shown in the gift registry. Accounts without a number are hidden. */
export interface GiftAccount {
  bank: L;
  holder: string;
  number: string;
  /** Optional extra line, e.g. branch or "Telebirr". */
  note: L;
}

export interface Media {
  id: number;
  kind: MediaKind;
  url: string;
  originalName: string;
  mime: string;
  size: number;
  createdAt: string;
}

export type Attending = "yes" | "no";
export type ModerationStatus = "pending" | "approved" | "rejected";

export interface RsvpRecord {
  id: number;
  name: string;
  attending: Attending;
  guests: number;
  phone: string;
  wish: string;
  wishStatus: ModerationStatus;
  createdAt: string;
}

export interface PublicWish {
  id: number;
  name: string;
  text: string;
}

export interface GuestUpload {
  id: number;
  url: string;
  kind: MediaKind;
  sender: string;
  status: ModerationStatus;
  size: number;
  createdAt: string;
}

export interface DashboardStats {
  rsvps: { total: number; attending: number; declined: number; guests: number };
  wishesPending: number;
  guestUploads: { total: number; pending: number };
  media: { count: number; bytes: number };
  latestRsvps: RsvpRecord[];
}
