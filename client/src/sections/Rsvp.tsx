import { useState, type FormEvent, type ReactNode } from "react";
import { useParams } from "react-router-dom";
import { ids } from "../config/nav";
import { ApiError, publicApi } from "../lib/api";
import { useContent } from "../lib/content";
import { cx } from "../lib/hooks";
import { usePrefs } from "../lib/prefs";
import { localDate } from "../lib/calendar";
import { Button, Reveal, Section, SectionTitle } from "../components/ui";

const inputClass =
  "w-full rounded-xl border border-input bg-card px-4 py-3 text-base text-foreground outline-none transition-all duration-300 focus:border-accent focus:ring-2 focus:ring-ring/40 aria-[invalid=true]:border-destructive";

const options = [
  { value: "yes", label: "Joyfully accepts" },
  { value: "no", label: "Regretfully declines" },
] as const;

type Errors = { name?: string; wish?: string; submit?: string };

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block eyebrow-caps text-foreground/80">{label}</label>
      {children}
      {error && <p id={`${id}-error`} className="mt-1 text-sm text-destructive">{error}</p>}
    </div>
  );
}

/** Notifies the Wishes section that a new RSVP arrived. */
export const RSVP_EVENT = "rsvp:submitted";

export function Rsvp() {
  const c = useContent();
  const { t, tl, lang } = usePrefs();
  const { slug = "" } = useParams<{ slug: string }>();
  const [done, setDone] = useState<{ wishPending: boolean } | null>(null);
  const [sending, setSending] = useState(false);
  const [attending, setAttending] = useState<"yes" | "no">("yes");
  const [errors, setErrors] = useState<Errors>({});
  const d = localDate(c, lang);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const wish = String(data.get("wish") ?? "").trim();
    const errs: Errors = {};
    if (!name) errs.name = "Please enter your name.";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSending(true);
    try {
      const r = await publicApi.rsvp(slug, {
        name,
        attending,
        wish,
        guests: Number(data.get("guests") ?? 1),
        phone: String(data.get("phone") ?? "").trim(),
      });
      setDone({ wishPending: r.wishPending });
      window.dispatchEvent(new Event(RSVP_EVENT));
    } catch (err) {
      setErrors({ submit: err instanceof ApiError && err.status !== 500 ? err.message : "Something went wrong. Please try again." });
    } finally {
      setSending(false);
    }
  }

  return (
    <Section id={ids.rsvp} width="5xl">
      <SectionTitle eyebrow="Will you join us?" title="RSVP" subtitle="We can't wait to celebrate with you." />
      {c.rsvp.closed ? (
        <p className="stationery mx-auto max-w-xl rounded-3xl bg-card p-10 text-center text-lg text-primary shadow-elegant">{t("RSVP is now closed. Thank you!")}</p>
      ) : done ? (
        <div className="stationery relative mx-auto max-w-xl rounded-3xl bg-card p-8 text-center shadow-elegant sm:p-12" role="status">
          <div className="btn-gold mx-auto mb-6 grid h-20 w-20 place-items-center rounded-full text-4xl text-accent-foreground" aria-hidden="true">✓</div>
          <h3 className="font-display text-4xl font-medium text-accent">{t("Thank you!")}</h3>
          <p className="mt-2 font-display text-2xl font-medium text-primary">{t("Your response has been received")}</p>
          <p className="mx-auto mt-3 max-w-md text-muted-foreground">
            {t(attending === "yes" ? "We're overjoyed that you'll be part of our special day." : "You will be missed, and we're grateful you let us know.")}
          </p>
          {done.wishPending && <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{t("Your wish will appear once the couple approves it.")}</p>}
          <Button variant="outline" onClick={() => setDone(null)} className="mt-8">
            {t("Submit another response")}
          </Button>
        </div>
      ) : (
        <Reveal className="stationery mx-auto grid max-w-4xl overflow-hidden rounded-3xl bg-card shadow-elegant md:grid-cols-[1fr_1.4fr]">
          {/* Left panel: couple + date */}
          <div className="relative hidden flex-col justify-between overflow-hidden bg-navy p-9 text-cream md:flex">
            <div className="grain absolute inset-0" aria-hidden="true" />
            <span className="animate-twinkle absolute right-6 top-8 text-lg text-tan/50" aria-hidden="true">✦</span>
            <div className="relative">
              <p className="eyebrow-caps text-tan">{t("RSVP")}</p>
              <p className="mt-5 font-display text-3xl font-medium leading-snug">
                {tl(c.couple.groom)}
                <span className="mx-1.5 font-display text-2xl font-medium text-tan">&amp;</span>
                {tl(c.couple.bride)}
              </p>
            </div>
            <div className="relative">
              <p className="font-display text-3xl font-medium text-tan">{t("We're getting married")}</p>
              <div className="mt-4 flex items-center gap-3" aria-hidden="true">
                <span className="h-px w-10 bg-cream/40" />
                <span className="rotate-45 text-tan text-sm">◆</span>
                <span className="h-px w-10 bg-cream/40" />
              </div>
              <p className="mt-4 eyebrow-caps text-cream/80">{d.short}</p>
            </div>
          </div>

          {/* Right: form */}
          <form onSubmit={onSubmit} noValidate className="grid gap-6 p-6 sm:p-10">
            <Field id="name" label={t("Full Name")} error={errors.name && t(errors.name)}>
              <input id="name" name="name" type="text" autoComplete="name" required className={inputClass} placeholder={t("Your full name")} maxLength={100}
                aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-error" : undefined} />
            </Field>
            <fieldset>
              <legend className="mb-2.5 block eyebrow-caps text-foreground/80">{t("Will you attend?")}</legend>
              <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
                {options.map((o) => (
                  <label
                    key={o.value}
                    className={cx(
                      "cursor-pointer rounded-xl border px-4 py-3.5 text-center text-sm font-medium tracking-wide transition-all duration-300 has-focus-visible:ring-2 has-focus-visible:ring-ring",
                      attending === o.value
                        ? "border-accent bg-accent/10 text-primary shadow-soft"
                        : "border-input bg-card text-muted-foreground hover:border-accent/50",
                    )}
                  >
                    <input type="radio" name="attending" value={o.value} checked={attending === o.value} onChange={() => setAttending(o.value)} className="sr-only" />
                    {t(o.label)}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="grid gap-6 sm:grid-cols-2">
              {attending === "yes" && c.rsvp.allowGuests && c.rsvp.maxGuests > 1 && (
                <Field id="guests" label={t("Number of guests")}>
                  <select id="guests" name="guests" defaultValue="1" className={inputClass}>
                    {Array.from({ length: Math.min(c.rsvp.maxGuests, 20) }, (_, i) => (
                      <option key={i + 1} value={i + 1}>{i + 1}</option>
                    ))}
                  </select>
                </Field>
              )}
              <Field id="phone" label={t("Phone (optional)")}>
                <input id="phone" name="phone" type="tel" autoComplete="tel" className={inputClass} maxLength={40} />
              </Field>
            </div>
            <Field id="wish" label={t("Message for the couple (optional)")} error={errors.wish && t(errors.wish)}>
              <textarea id="wish" name="wish" rows={4} className={inputClass} maxLength={1000} placeholder={t("Share your well wishes...")}
                aria-invalid={!!errors.wish} aria-describedby={errors.wish ? "wish-error" : undefined} />
            </Field>
            {errors.submit && <p className="text-sm text-destructive" role="alert">{t(errors.submit)}</p>}
            <Button type="submit" size="lg" disabled={sending} className="w-full py-4 uppercase tracking-[0.25em]">
              {t(sending ? "Sending..." : "Send RSVP")}
            </Button>
          </form>
        </Reveal>
      )}
    </Section>
  );
}
