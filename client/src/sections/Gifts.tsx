import { useState } from "react";
import { ids } from "../config/nav";
import { useContent } from "../lib/content";
import { cx } from "../lib/hooks";
import { usePrefs } from "../lib/prefs";
import { GiftCard } from "../components/GiftCard";
import { Button, Reveal, Section, SectionTitle } from "../components/ui";

/**
 * Gift registry, as on the original invitation: "With gratitude / Gift Registry",
 * a "Send a Gift" button that reveals the account cards, and "Hide details".
 * Accounts and their numbers are managed in Admin → Site content → Gifts.
 */
export function Gifts() {
  const c = useContent();
  const { t, tl } = usePrefs();
  const accounts = c.gifts.accounts.filter((a) => a.number.trim());
  const [open, setOpen] = useState(!c.gifts.reveal);

  return (
    <Section id={ids.gifts} width="4xl">
      <SectionTitle eyebrow="With gratitude" title="Gift Registry" subtitle={tl(c.gifts.message) || undefined} />

      {open ? (
        <>
          {accounts.length > 0 ? (
            <div className="mx-auto flex max-w-3xl flex-wrap justify-center gap-5 sm:gap-6">
              {accounts.map((a, i) => (
                <Reveal key={`${a.number}-${i}`} className={cx("w-full", ["", "d1", "d2"][i % 3], accounts.length > 1 && "sm:w-[calc(50%-0.75rem)]")}>
                  <GiftCard account={a} className="h-full" />
                </Reveal>
              ))}
            </div>
          ) : (
            <p className="stationery mx-auto max-w-md rounded-2xl bg-card p-8 text-center text-muted-foreground shadow-soft">
              {t("Gift details will be shared here soon.")}
            </p>
          )}
          {c.gifts.reveal && (
            <div className="mt-6 flex justify-center">
              <button type="button" onClick={() => setOpen(false)} className="min-h-11 text-sm text-muted-foreground underline-offset-4 hover:text-accent hover:underline">
                {t("Hide details")}
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="flex justify-center">
          <Button size="lg" onClick={() => setOpen(true)} className="uppercase tracking-[0.2em]">
            {t("Send a Gift")}
          </Button>
        </div>
      )}
    </Section>
  );
}
