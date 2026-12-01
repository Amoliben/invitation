import { useEffect, useState, type ReactNode } from "react";
import { SECTION_KEYS, type SectionKey, type SiteContent } from "../../../../shared/content.ts";
import { adminApi } from "../../lib/api";
import { cx } from "../../lib/hooks";
import { emptyL, LField, ListEditor, MediaField } from "../fields";
import { MediaPicker, MediaThumb } from "../MediaPicker";
import { BANK_PRESETS, isValidAccount } from "../../config/banks";
import { GiftCard } from "../../components/GiftCard";
import { Btn, Card, Empty, errorText, Field, Input, inputCls, PageHeader, Textarea, Toggle, useToast } from "../ui";

type Update = (fn: (draft: SiteContent) => void) => void;
type TabProps = { c: SiteContent; update: Update };

// ------------------------------------------------------------------ tabs

function GeneralTab({ c, update }: TabProps) {
  // "2026-11-21T15:00:00+03:00" → local part + offset
  const local = c.event.date.slice(0, 16);
  const offset = c.event.date.length > 19 ? c.event.date.slice(19) : "+03:00";
  const setDate = (l: string, o: string) => update((d) => void (d.event.date = `${l}:00${o}`));

  return (
    <div className="space-y-6">
      <Card title="Couple">
        <div className="space-y-4">
          <LField label="Groom's name" value={c.couple.groom} onChange={(v) => update((d) => void (d.couple.groom = v))} />
          <LField label="Bride's name" value={c.couple.bride} onChange={(v) => update((d) => void (d.couple.bride = v))} />
        </div>
      </Card>

      <Card title="Wedding date">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Date & time" hint="Ceremony start, used by the countdown and calendar.">
            <Input type="datetime-local" value={local} onChange={(e) => setDate(e.target.value, offset)} />
          </Field>
          <Field label="UTC offset" hint="Ethiopia is +03:00">
            <Input value={offset} onChange={(e) => setDate(local, e.target.value)} pattern="[+-]\d{2}:\d{2}" />
          </Field>
          <Field label="Event length (hours)" hint="For calendar invites.">
            <Input type="number" min={1} max={48} value={c.event.durationHours} onChange={(e) => update((d) => void (d.event.durationHours = Number(e.target.value) || 1))} />
          </Field>
        </div>
        <div className="mt-4 space-y-4">
          <LField label="Date as displayed" value={c.event.dateLabel} onChange={(v) => update((d) => void (d.event.dateLabel = v))} hint="e.g. November 21, 2026 / ኅዳር 12 ቀን 2019 ዓ.ም" />
          <div>
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">Amharic date card (Schedule section)</span>
            <div className="grid gap-2 sm:grid-cols-3">
              <Input placeholder="Weekday — ቅዳሜ" value={c.event.amDate.weekday} onChange={(e) => update((d) => void (d.event.amDate.weekday = e.target.value))} />
              <Input placeholder="Day — 12" value={c.event.amDate.day} onChange={(e) => update((d) => void (d.event.amDate.day = e.target.value))} />
              <Input placeholder="Month & year — ኅዳር 2019 ዓ.ም" value={c.event.amDate.monthYear} onChange={(e) => update((d) => void (d.event.amDate.monthYear = e.target.value))} />
            </div>
          </div>
        </div>
      </Card>

      <Card title="Welcome message">
        <LField
          label="Hero message"
          multiline
          value={c.hero.message}
          onChange={(v) => update((d) => void (d.hero.message = v))}
          hint="Short romantic line under the names on the first screen. Leave English empty to hide."
        />
      </Card>

      <Card title="Main images & music">
        <div className="grid gap-5 md:grid-cols-2">
          <MediaField label="Hero background" value={c.images.hero} onChange={(v) => update((d) => void (d.images.hero = v))} hint="Large landscape photo, at least 1600px wide." />
          <MediaField label="Envelope / welcome photo" value={c.images.envelope} onChange={(v) => update((d) => void (d.images.envelope = v))} hint="Portrait photo shown on the 'Open invitation' screen." />
          <MediaField label="Schedule card background" value={c.images.scheduleBackdrop} onChange={(v) => update((d) => void (d.images.scheduleBackdrop = v))} />
          <MediaField label="Background music" kind="audio" value={c.music} onChange={(v) => update((d) => void (d.music = v))} hint="Starts when a guest opens the invitation." />
        </div>
      </Card>

      <Card title="Link preview (WhatsApp, Telegram, Facebook)">
        <p className="mb-4 text-sm text-muted-foreground">What guests see when the invitation link is shared. Leave empty to use the names, date and hero photo.</p>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-4">
            <Field label="Title"><Input value={c.seo.title} maxLength={90} onChange={(e) => update((d) => void (d.seo.title = e.target.value))} placeholder={`${c.couple.groom.en} & ${c.couple.bride.en} — Our Wedding Celebration`} /></Field>
            <Field label="Description"><Textarea value={c.seo.description} maxLength={200} onChange={(e) => update((d) => void (d.seo.description = e.target.value))} /></Field>
          </div>
          <MediaField label="Preview image" value={c.seo.image} onChange={(v) => update((d) => void (d.seo.image = v))} hint="Cropped to 1200×630 automatically. Uses the hero photo if empty." />
        </div>
      </Card>

      <Card title="Contact & social links">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Email"><Input value={c.contact.email} onChange={(e) => update((d) => void (d.contact.email = e.target.value))} /></Field>
          <Field label="Phone"><Input value={c.contact.phone} onChange={(e) => update((d) => void (d.contact.phone = e.target.value))} /></Field>
          <Field label="Instagram URL"><Input value={c.socials.instagram} onChange={(e) => update((d) => void (d.socials.instagram = e.target.value))} placeholder="https://instagram.com/…" /></Field>
          <Field label="Facebook URL"><Input value={c.socials.facebook} onChange={(e) => update((d) => void (d.socials.facebook = e.target.value))} placeholder="https://facebook.com/…" /></Field>
          <Field label="Telegram URL"><Input value={c.socials.telegram} onChange={(e) => update((d) => void (d.socials.telegram = e.target.value))} placeholder="https://t.me/…" /></Field>
        </div>
      </Card>
    </div>
  );
}

function InvitationTab({ c, update }: TabProps) {
  const inv = c.invitation;
  return (
    <div className="space-y-6">
      <Card title="Invitation letter">
        <div className="space-y-4">
          <LField label="Verse" multiline value={inv.verse} onChange={(v) => update((d) => void (d.invitation.verse = v))} hint="Leave English empty to hide the verse." />
          <LField label="Verse reference" value={inv.verseRef} onChange={(v) => update((d) => void (d.invitation.verseRef = v))} />
          <LField label="Venue" value={inv.venue} onChange={(v) => update((d) => void (d.invitation.venue = v))} />
          <LField label="City" value={inv.city} onChange={(v) => update((d) => void (d.invitation.city = v))} />
          <LField label="Ceremony time" value={inv.time} onChange={(v) => update((d) => void (d.invitation.time = v))} />
        </div>
      </Card>
      <Card title="Event schedule">
        <ListEditor
          items={c.schedule}
          onChange={(v) => update((d) => void (d.schedule = v))}
          create={() => ({ title: emptyL(), time: emptyL(), desc: emptyL() })}
          itemLabel={(s) => [s.time.en, s.title.en].filter(Boolean).join(" — ")}
          addLabel="Add schedule item"
          render={(s, set) => (
            <>
              <LField label="Title" value={s.title} onChange={(v) => set({ ...s, title: v })} />
              <LField label="Time" value={s.time} onChange={(v) => set({ ...s, time: v })} />
              <LField label="Description" value={s.desc} onChange={(v) => set({ ...s, desc: v })} />
            </>
          )}
        />
      </Card>
    </div>
  );
}

function DetailsTab({ c, update }: TabProps) {
  const [picking, setPicking] = useState(false);
  const dc = c.dressCode;
  return (
    <div className="space-y-6">
      <Card title="Wedding details cards">
        <p className="mb-4 text-sm text-muted-foreground">
          Date, ceremony time and venue come from the General and Invitation tabs. Cards below are hidden while empty.
        </p>
        <div className="space-y-4">
          <LField label="Venue address" value={c.details.address} onChange={(v) => update((d) => void (d.details.address = v))} hint="Full street address. Falls back to the first location's address." />
          <LField label="Reception time" value={c.details.receptionTime} onChange={(v) => update((d) => void (d.details.receptionTime = v))} />
          <LField label="Reception venue" value={c.details.receptionVenue} onChange={(v) => update((d) => void (d.details.receptionVenue = v))} />
          <LField label="Additional information" multiline value={c.details.notes} onChange={(v) => update((d) => void (d.details.notes = v))} hint="e.g. parking, transport, children." />
        </div>
      </Card>

      <Card title="Dress code">
        <p className="mb-4 text-sm text-muted-foreground">The section is hidden until you add text, colors or photos.</p>
        <div className="space-y-5">
          <LField label="Description" multiline value={dc.text} onChange={(v) => update((d) => void (d.dressCode.text = v))} hint="e.g. Formal attire. We kindly ask guests to wear…" />
          <div>
            <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">Color palette</span>
            <div className="flex flex-wrap items-center gap-3">
              {dc.palette.map((hex, i) => (
                <div key={i} className="flex items-center gap-1 rounded-lg border border-border bg-background p-1">
                  <input
                    type="color"
                    aria-label={`Color ${i + 1}`}
                    value={/^#[0-9a-f]{6}$/i.test(hex) ? hex : "#c8a96a"}
                    onChange={(e) => update((d) => void (d.dressCode.palette[i] = e.target.value))}
                    className="h-11 w-12 cursor-pointer rounded border-0 bg-transparent"
                  />
                  <Btn size="sm" variant="ghost" aria-label="Remove color" onClick={() => update((d) => void d.dressCode.palette.splice(i, 1))}>✕</Btn>
                </div>
              ))}
              <Btn variant="secondary" onClick={() => update((d) => void d.dressCode.palette.push("#c8a96a"))}>+ Add color</Btn>
            </div>
          </div>
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Example photos</span>
              <Btn size="sm" variant="secondary" onClick={() => setPicking(true)}>+ Add photos</Btn>
            </div>
            {dc.images.length > 0 && (
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                {dc.images.map((url, i) => (
                  <div key={url + i} className="relative overflow-hidden rounded-lg border border-border">
                    <MediaThumb url={url} kind="image" className="aspect-3/4 w-full" />
                    <Btn size="sm" variant="secondary" className="absolute right-1 top-1" aria-label="Remove" onClick={() => update((d) => void d.dressCode.images.splice(i, 1))}>✕</Btn>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        {picking && (
          <MediaPicker
            kind="image"
            multiple
            onClose={() => setPicking(false)}
            onPick={(items) => update((d) => void d.dressCode.images.push(...items.map((m) => m.url).filter((u) => !d.dressCode.images.includes(u))))}
          />
        )}
      </Card>
    </div>
  );
}

function FaqClosingTab({ c, update }: TabProps) {
  return (
    <div className="space-y-6">
      <Card title="Frequently asked questions">
        <p className="mb-4 text-sm text-muted-foreground">Questions without an English answer stay hidden on the site, so you can prepare them in advance.</p>
        <ListEditor
          items={c.faq}
          onChange={(v) => update((d) => void (d.faq = v))}
          create={() => ({ q: emptyL(), a: emptyL() })}
          itemLabel={(f) => `${f.q.en}${f.a.en ? "" : "  (hidden — no answer)"}`}
          addLabel="Add question"
          render={(f, set) => (
            <>
              <LField label="Question" value={f.q} onChange={(v) => set({ ...f, q: v })} />
              <LField label="Answer" multiline value={f.a} onChange={(v) => set({ ...f, a: v })} />
            </>
          )}
        />
      </Card>
      <Card title="Closing invitation">
        <div className="space-y-4">
          <LField label="Final message" multiline value={c.closing.message} onChange={(v) => update((d) => void (d.closing.message = v))} />
          <MediaField label="Background photo" value={c.closing.image} onChange={(v) => update((d) => void (d.closing.image = v))} />
        </div>
      </Card>
    </div>
  );
}

function CoupleTab({ c, update }: TabProps) {
  return (
    <div className="space-y-6">
      <Card title="About the couple">
        <ListEditor
          items={c.people}
          onChange={(v) => update((d) => void (d.people = v))}
          create={() => ({ who: "bride" as const, role: emptyL(), img: "", bio: emptyL() })}
          itemLabel={(p) => `${p.role.en || p.who}`}
          addLabel="Add person"
          render={(p, set) => (
            <>
              <Field label="Who">
                <select className={inputCls} value={p.who} onChange={(e) => set({ ...p, who: e.target.value as "bride" | "groom" })}>
                  <option value="bride">Bride (uses bride's name)</option>
                  <option value="groom">Groom (uses groom's name)</option>
                </select>
              </Field>
              <LField label="Role" value={p.role} onChange={(v) => set({ ...p, role: v })} hint="e.g. The Bride / ሙሽራይቱ" />
              <MediaField label="Portrait photo" value={p.img} onChange={(v) => set({ ...p, img: v })} />
              <LField label="Bio" multiline value={p.bio} onChange={(v) => set({ ...p, bio: v })} />
            </>
          )}
        />
      </Card>
      <Card title="Love story timeline">
        <ListEditor
          items={c.story}
          onChange={(v) => update((d) => void (d.story = v))}
          create={() => ({ year: emptyL(), title: emptyL(), text: emptyL(), img: "" })}
          itemLabel={(s) => [s.year.en, s.title.en].filter(Boolean).join(" — ")}
          addLabel="Add story moment"
          render={(s, set) => (
            <>
              <LField label="When" value={s.year} onChange={(v) => set({ ...s, year: v })} hint="e.g. Six years ago / July 12, 2025" />
              <LField label="Title" value={s.title} onChange={(v) => set({ ...s, title: v })} />
              <LField label="Text" multiline value={s.text} onChange={(v) => set({ ...s, text: v })} />
              <MediaField label="Photo" value={s.img} onChange={(v) => set({ ...s, img: v })} />
            </>
          )}
        />
      </Card>
    </div>
  );
}

function FilmsTab({ c, update }: TabProps) {
  return (
    <Card title="Films">
      <p className="mb-4 text-sm text-muted-foreground">Upload videos in the Media library (MP4 recommended), then choose them here. The section hides when the list is empty.</p>
      <ListEditor
        items={c.films}
        onChange={(v) => update((d) => void (d.films = v))}
        create={() => ({ title: emptyL(), label: emptyL(), src: "", poster: "" })}
        itemLabel={(f) => f.title.en}
        addLabel="Add film"
        render={(f, set) => (
          <>
            <LField label="Title" value={f.title} onChange={(v) => set({ ...f, title: v })} hint="e.g. Engagement" />
            <LField label="Subtitle" value={f.label} onChange={(v) => set({ ...f, label: v })} />
            <div className="grid gap-5 md:grid-cols-2">
              <MediaField label="Video" kind="video" value={f.src} onChange={(v) => set({ ...f, src: v })} />
              <MediaField label="Cover image (optional)" value={f.poster} onChange={(v) => set({ ...f, poster: v })} />
            </div>
          </>
        )}
      />
    </Card>
  );
}

function GalleryTab({ c, update }: TabProps) {
  const [picking, setPicking] = useState(false);
  const move = (i: number, dir: number) =>
    update((d) => {
      const [x] = d.gallery.splice(i, 1);
      d.gallery.splice(i + dir, 0, x);
    });

  return (
    <Card
      title={`Gallery (${c.gallery.length})`}
      actions={<Btn onClick={() => setPicking(true)}>+ Add photos / videos</Btn>}
    >
      <Field label="Shown before “See all photos”" className="mb-4 max-w-xs">
        <Input type="number" min={1} max={100} value={c.galleryPreviewCount} onChange={(e) => update((d) => void (d.galleryPreviewCount = Number(e.target.value) || 1))} />
      </Field>
      {c.gallery.length === 0 ? (
        <Empty>No photos yet.</Empty>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {c.gallery.map((g, i) => (
            <div key={g.url + i} className={cx("overflow-hidden rounded-lg border bg-background", i < c.galleryPreviewCount ? "border-accent/60" : "border-border")}>
              <div className="relative">
                <MediaThumb url={g.url} kind={g.kind} className="aspect-square w-full" />
                <span className="absolute left-1.5 top-1.5 rounded-md bg-background/85 px-1.5 text-xs tabular-nums text-foreground">{i + 1}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex">
                  <Btn size="sm" variant="ghost" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move earlier">←</Btn>
                  <Btn size="sm" variant="ghost" disabled={i === c.gallery.length - 1} onClick={() => move(i, 1)} aria-label="Move later">→</Btn>
                  <Btn size="sm" variant="ghost" className="text-destructive" onClick={() => update((d) => void d.gallery.splice(i, 1))} aria-label="Remove">✕</Btn>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {picking && (
        <MediaPicker
          kind={["image", "video"]}
          multiple
          onClose={() => setPicking(false)}
          onPick={(items) =>
            update((d) => {
              for (const m of items) if (!d.gallery.some((g) => g.url === m.url)) d.gallery.push({ url: m.url, kind: m.kind });
            })
          }
        />
      )}
    </Card>
  );
}

function GiftsTab({ c, update }: TabProps) {
  const shown = c.gifts.accounts.filter((a) => a.number.trim()).length;
  return (
    <div className="space-y-6">
      <Card title="Gift registry">
        <div className="space-y-4">
          <LField label="Message" multiline value={c.gifts.message} onChange={(v) => update((d) => void (d.gifts.message = v))} hint="Shown under the “Gift Registry” heading." />
          <Toggle
            label="Show accounts after tapping “Send a Gift”"
            hint="Off: the account cards are always visible."
            checked={c.gifts.reveal}
            onChange={(v) => update((d) => void (d.gifts.reveal = v))}
          />
          <p className="rounded-lg bg-secondary px-3 py-2 text-sm text-muted-foreground">
            {shown === 0
              ? "No account has a number yet. Guests who tap “Send a Gift” will see “Gift details will be shared here soon.”"
              : `${shown} account${shown > 1 ? "s are" : " is"} shown on the site. Accounts without a number stay hidden.`}
          </p>
        </div>
      </Card>

      <Card title="Accounts">
        <ListEditor
          items={c.gifts.accounts}
          onChange={(v) => update((d) => void (d.gifts.accounts = v))}
          create={() => ({ bank: { ...BANK_PRESETS[0] }, holder: "", number: "", note: emptyL() })}
          itemLabel={(a) => `${a.holder || "New account"} · ${a.bank.en || "—"}${a.number.trim() ? "" : "  (hidden — no number)"}`}
          addLabel="Add account"
          render={(a, set) => {
            const valid = isValidAccount(a.number);
            return (
              <div className="grid gap-5 lg:grid-cols-[1fr_22rem]">
                <div className="space-y-4">
                  <Field label="Bank or wallet">
                    <select
                      className={inputCls}
                      value={BANK_PRESETS.findIndex((b) => b.en === a.bank.en)}
                      onChange={(e) => {
                        const i = Number(e.target.value);
                        if (i >= 0) set({ ...a, bank: { ...BANK_PRESETS[i] } });
                      }}
                    >
                      <option value={-1}>Other (type the name below)</option>
                      {BANK_PRESETS.map((b, i) => (
                        <option key={b.en} value={i}>{b.en}</option>
                      ))}
                    </select>
                  </Field>
                  <LField label="Bank name as shown" value={a.bank} onChange={(v) => set({ ...a, bank: v })} />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Account holder">
                      <Input value={a.holder} maxLength={100} onChange={(e) => set({ ...a, holder: e.target.value })} placeholder="Full name on the account" />
                    </Field>
                    <Field label="Account number" hint={valid ? "Digits, spaces or dashes. Leave empty to hide." : undefined}>
                      <Input
                        value={a.number}
                        inputMode="numeric"
                        autoComplete="off"
                        maxLength={41}
                        aria-invalid={!valid}
                        className={valid ? "" : "border-destructive"}
                        onChange={(e) => set({ ...a, number: e.target.value })}
                        placeholder="1000123456789"
                      />
                      {!valid && <span className="mt-1 block text-xs text-destructive">Use digits, spaces and dashes only.</span>}
                    </Field>
                  </div>
                  <LField label="Note (optional)" value={a.note} onChange={(v) => set({ ...a, note: v })} hint="e.g. branch name, or “Mobile money”." />
                </div>
                <div className="rounded-xl bg-secondary/60 p-3">
                  <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">Preview</span>
                  <GiftCard account={a} />
                </div>
              </div>
            );
          }}
        />
      </Card>
    </div>
  );
}

function LocationsTab({ c, update }: TabProps) {
  return (
    <div className="space-y-6">
      <Card title="Locations">
        <ListEditor
          items={c.locations}
          onChange={(v) => update((d) => void (d.locations = v))}
          create={() => ({ id: `loc-${Date.now()}`, label: emptyL(), address: emptyL(), query: "", url: "" })}
          itemLabel={(l) => l.label.en}
          addLabel="Add location"
          render={(l, set) => (
            <>
              <LField label="Name" value={l.label} onChange={(v) => set({ ...l, label: v })} />
              <LField label="Address" value={l.address} onChange={(v) => set({ ...l, address: v })} />
              <Field label="Map position" hint="Coordinates like 9.0300,38.7400 (right-click a place in Google Maps to copy them) or an address.">
                <Input value={l.query} onChange={(e) => set({ ...l, query: e.target.value })} />
              </Field>
              <Field label="Google Maps share link (optional)" hint="Opened when a guest taps “View on map”.">
                <Input value={l.url} onChange={(e) => set({ ...l, url: e.target.value })} placeholder="https://maps.app.goo.gl/…" />
              </Field>
            </>
          )}
        />
      </Card>
    </div>
  );
}

const sectionNames: Record<SectionKey, string> = {
  countdown: "Countdown",
  invitation: "Invitation letter",
  details: "Wedding details cards",
  schedule: "Event schedule",
  about: "About the couple",
  story: "Love story",
  films: "Films",
  gallery: "Gallery",
  marquee: "Photo strip",
  guestGallery: "Guest gallery (uploads)",
  rsvp: "RSVP form",
  dressCode: "Dress code",
  faq: "FAQ",
  gifts: "Gift registry",
  wishes: "Wishes",
  locations: "Locations",
  closing: "Closing invitation",
};

function SettingsTab({ c, update }: TabProps) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card title="Visible sections">
        {SECTION_KEYS.map((k) => (
          <Toggle key={k} label={sectionNames[k]} checked={c.sections[k]} onChange={(v) => update((d) => void (d.sections[k] = v))} />
        ))}
      </Card>
      <div className="space-y-6">
        <Card title="RSVP & wishes">
          <Toggle label="RSVP closed" hint="Guests see a 'closed' message instead of the form." checked={c.rsvp.closed} onChange={(v) => update((d) => void (d.rsvp.closed = v))} />
          <Toggle
            label="Guests may bring others"
            hint="Shows a 'Number of guests' choice on the RSVP form."
            checked={c.rsvp.allowGuests}
            onChange={(v) => update((d) => void (d.rsvp.allowGuests = v))}
          />
          {c.rsvp.allowGuests && (
            <Field label="Maximum people per RSVP" className="mb-2 ml-12 max-w-[10rem]">
              <Input type="number" min={2} max={20} value={c.rsvp.maxGuests} onChange={(e) => update((d) => void (d.rsvp.maxGuests = Math.min(Math.max(Number(e.target.value) || 2, 2), 20)))} />
            </Field>
          )}
          <Toggle
            label="Approve wishes before they appear"
            hint="New wishes wait in RSVPs & wishes until you show them."
            checked={c.rsvp.wishesRequireApproval}
            onChange={(v) => update((d) => void (d.rsvp.wishesRequireApproval = v))}
          />
        </Card>
        <Card title="Guest uploads">
          <Toggle
            label="Approve uploads before they appear"
            hint="Recommended. Review them under Guest uploads."
            checked={c.guestGallery.requireApproval}
            onChange={(v) => update((d) => void (d.guestGallery.requireApproval = v))}
          />
          <Field label="Telegram bot link (optional)" className="mt-3">
            <Input value={c.guestGallery.telegramBot} onChange={(e) => update((d) => void (d.guestGallery.telegramBot = e.target.value))} placeholder="https://t.me/your_bot" />
          </Field>
        </Card>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ page

const tabs: { id: string; label: string; render: (p: TabProps) => ReactNode }[] = [
  { id: "general", label: "General", render: (p) => <GeneralTab {...p} /> },
  { id: "invitation", label: "Invitation & schedule", render: (p) => <InvitationTab {...p} /> },
  { id: "details", label: "Details & dress code", render: (p) => <DetailsTab {...p} /> },
  { id: "couple", label: "Couple & story", render: (p) => <CoupleTab {...p} /> },
  { id: "films", label: "Films", render: (p) => <FilmsTab {...p} /> },
  { id: "gallery", label: "Gallery", render: (p) => <GalleryTab {...p} /> },
  { id: "gifts", label: "Gifts", render: (p) => <GiftsTab {...p} /> },
  { id: "locations", label: "Locations", render: (p) => <LocationsTab {...p} /> },
  { id: "faq", label: "FAQ & closing", render: (p) => <FaqClosingTab {...p} /> },
  { id: "settings", label: "Sections & settings", render: (p) => <SettingsTab {...p} /> },
];

export function ContentEditor() {
  const [saved, setSaved] = useState<SiteContent | null>(null);
  const [draft, setDraft] = useState<SiteContent | null>(null);
  const [tab, setTab] = useState(tabs[0].id);
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  useEffect(() => {
    adminApi
      .content()
      .then((c) => {
        setSaved(c);
        setDraft(c);
      })
      .catch((e) => toast(errorText(e), true));
  }, [toast]);

  const dirty = !!draft && JSON.stringify(draft) !== JSON.stringify(saved);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const update: Update = (fn) =>
    setDraft((d) => {
      if (!d) return d;
      const next = structuredClone(d);
      fn(next);
      return next;
    });

  async function save() {
    if (!draft) return;
    const bad = draft.gifts.accounts.findIndex((a) => !isValidAccount(a.number));
    if (bad >= 0) {
      setTab("gifts");
      toast(`Gift account ${bad + 1}: the account number may only contain digits, spaces and dashes.`, true);
      return;
    }
    setSaving(true);
    try {
      const c = await adminApi.saveContent(draft);
      setSaved(c);
      setDraft(c);
      toast("Saved — the site is updated.");
    } catch (e) {
      toast(errorText(e), true);
    } finally {
      setSaving(false);
    }
  }

  if (!draft) return <Empty>Loading…</Empty>;
  const current = tabs.find((t) => t.id === tab)!;

  return (
    <>
      <PageHeader
        title="Site content"
        subtitle="Everything guests see, in English, Amharic and Afaan Oromoo side by side. An empty translation shows the English text."
        actions={
          <>
            {dirty && <span className="text-sm text-amber-600 dark:text-amber-400">Unsaved changes</span>}
            <Btn variant="secondary" disabled={!dirty || saving} onClick={() => setDraft(saved)}>Discard</Btn>
            <Btn disabled={!dirty || saving} onClick={save}>{saving ? "Saving…" : "Save changes"}</Btn>
          </>
        }
      />
      {/* Phones: one native picker instead of ten tabs scrolling off-screen */}
      <label className="mb-5 block sm:hidden">
        <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">Section</span>
        <select className={inputCls} value={tab} onChange={(e) => setTab(e.target.value)} aria-label="Section">
          {tabs.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
            </option>
          ))}
        </select>
      </label>
      <div className="mb-5 hidden gap-1 overflow-x-auto border-b border-border sm:flex">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cx("-mb-px min-h-10 whitespace-nowrap border-b-2 px-3 py-2 text-sm", tab === t.id ? "border-accent font-medium text-foreground" : "border-transparent text-muted-foreground hover:text-foreground")}
          >
            {t.label}
          </button>
        ))}
      </div>
      {current.render({ c: draft, update })}
      {dirty && (
        <div className="sticky bottom-[calc(4.75rem+env(safe-area-inset-bottom))] mt-6 flex justify-end sm:bottom-4">
          <Btn onClick={save} disabled={saving} className="w-full shadow-elegant sm:w-auto">{saving ? "Saving…" : "Save changes"}</Btn>
        </div>
      )}
    </>
  );
}
