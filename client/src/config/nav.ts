import type { SectionKey, SiteContent } from "../../../shared/content.ts";
import { hasText } from "../lib/text";

export const ids = {
  home: "home",
  countdown: "countdown",
  invitation: "invitation",
  details: "details",
  schedule: "schedule",
  about: "about",
  story: "story",
  films: "films",
  gallery: "gallery",
  guestGallery: "guest-gallery",
  location: "location",
  dressCode: "dress-code",
  rsvp: "rsvp",
  faq: "faq",
  gifts: "gifts",
  wishes: "wishes",
  closing: "closing",
} as const;

/** Header links, in page order. On large screens they sit inline; leftovers go into "More". */
const items: { id: string; label: string; section?: SectionKey }[] = [
  { id: ids.home, label: "Home" },
  { id: ids.invitation, label: "Invitation", section: "invitation" },
  { id: ids.details, label: "Details", section: "details" },
  { id: ids.schedule, label: "Schedule", section: "schedule" },
  { id: ids.story, label: "Our Story", section: "story" },
  { id: ids.about, label: "About Us", section: "about" },
  { id: ids.gallery, label: "Gallery", section: "gallery" },
  { id: ids.location, label: "Location", section: "locations" },
  { id: ids.dressCode, label: "Dress Code", section: "dressCode" },
  { id: ids.rsvp, label: "RSVP", section: "rsvp" },
  { id: ids.faq, label: "FAQ", section: "faq" },
  { id: ids.gifts, label: "Gifts", section: "gifts" },
  { id: ids.wishes, label: "Wishes", section: "wishes" },
  { id: ids.guestGallery, label: "Guest Gallery", section: "guestGallery" },
];

/** Menu items for sections that are switched on and actually have content. */
export function navItems(c: SiteContent) {
  const hasContent: Partial<Record<SectionKey, boolean>> = {
    dressCode: !!(hasText(c.dressCode.text) || c.dressCode.palette.length || c.dressCode.images.length),
    faq: c.faq.some((f) => hasText(f.q) && hasText(f.a)),
    gallery: c.gallery.length > 0,
    locations: c.locations.length > 0,
  };
  return items.filter((i) => !i.section || (c.sections[i.section] && hasContent[i.section] !== false));
}
