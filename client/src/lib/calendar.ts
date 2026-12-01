import type { SiteContent } from "../../../shared/content.ts";
import { OM_MONTHS, OM_WEEKDAYS, type Lang } from "../config/i18n";

const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

export function calendarLinks(c: SiteContent) {
  const start = new Date(c.event.date);
  const end = new Date(start.getTime() + c.event.durationHours * 36e5);
  const title = `${c.couple.bride.en} & ${c.couple.groom.en}'s Wedding`;
  const details = `Join us to celebrate the wedding of ${c.couple.bride.en} & ${c.couple.groom.en}.`;
  const location = `${c.invitation.venue.en}, ${c.invitation.city.en}`;
  const e = encodeURIComponent;

  const google = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${e(title)}&dates=${stamp(start)}/${stamp(end)}&details=${e(details)}&location=${e(location)}`;
  const outlook = `https://outlook.live.com/calendar/0/deeplink/compose?subject=${e(title)}&startdt=${start.toISOString()}&enddt=${end.toISOString()}&body=${e(details)}&location=${e(location)}&path=/calendar/action/compose&rru=addevent`;
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "BEGIN:VEVENT",
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${title}`,
    `DESCRIPTION:${details}`,
    `LOCATION:${location}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  return { google, outlook, apple: `data:text/calendar;charset=utf-8,${e(ics)}` };
}

/** Date parts in English, derived from the event date. */
export function dateParts(c: SiteContent) {
  const d = new Date(c.event.date);
  const timeZone = c.event.timeZone;
  return {
    weekday: d.toLocaleDateString("en-US", { weekday: "long", timeZone }),
    day: d.toLocaleDateString("en-US", { day: "numeric", timeZone }),
    monthYear: d.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone }),
    short: d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone }).toUpperCase(),
  };
}

/**
 * Date parts for the wedding-date card and invitation, in the visitor's language.
 * English is derived from the date; Amharic uses the Ethiopian-calendar text from the admin;
 * Afaan Oromoo is derived from the date with Oromo month and weekday names.
 */
export function localDate(c: SiteContent, lang: Lang) {
  const en = dateParts(c);
  if (lang === "am") {
    return { ...c.event.amDate, short: c.event.dateLabel.am || en.short };
  }
  if (lang === "om") {
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat("en-US", { timeZone: c.event.timeZone, year: "numeric", month: "numeric", day: "numeric", weekday: "short" })
        .formatToParts(new Date(c.event.date))
        .map((p) => [p.type, p.value]),
    );
    const weekday = OM_WEEKDAYS[["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(parts.weekday)];
    const month = OM_MONTHS[Number(parts.month) - 1];
    return { weekday, day: parts.day, monthYear: `${month} ${parts.year}`, short: c.event.dateLabel.om || `${month} ${parts.day}, ${parts.year}` };
  }
  return en;
}
