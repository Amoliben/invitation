import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useParams } from "react-router-dom";
import type { GuestUpload } from "../../../shared/content.ts";
import { ids } from "../config/nav";
import { downloadFile, publicApi, safeHref } from "../lib/api";
import { useContent } from "../lib/content";
import { usePrefs } from "../lib/prefs";
import { UploadIcon } from "../components/icons";
import { Img } from "../components/Img";
import { Modal } from "../components/Modal";
import { Button, pillClass, Reveal, Section, SectionTitle } from "../components/ui";

type PublicUpload = Omit<GuestUpload, "status">;

function UploadForm() {
  const { t } = usePrefs();
  const { slug = "" } = useParams<{ slug: string }>();
  const [files, setFiles] = useState<File[]>([]);
  const [sender, setSender] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const input = useRef<HTMLInputElement>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (files.length === 0 || progress !== null) return;
    setMessage(null);
    setProgress(0);
    try {
      const r = await publicApi.uploadGuest(slug, files, sender, setProgress);
      setMessage({ ok: true, text: t(r.pending ? "Thank you! Your photos will appear after the couple approves them." : "Thank you! Your photos were uploaded.") });
      setFiles([]);
      if (input.current) input.current.value = "";
    } catch (err) {
      setMessage({ ok: false, text: t(err instanceof Error ? err.message : "Something went wrong. Please try again.") });
    } finally {
      setProgress(null);
    }
  }

  return (
    <form onSubmit={submit} className="mt-6 grid gap-3.5 text-left">
      <input
        type="text"
        value={sender}
        onChange={(e) => setSender(e.target.value)}
        maxLength={80}
        placeholder={t("Your name (optional)")}
        className="min-h-11 w-full rounded-xl border border-input bg-card px-4 py-2.5 text-base text-foreground outline-none transition-colors focus:border-accent"
      />
      <label className="group flex cursor-pointer flex-col items-center justify-center gap-2.5 rounded-2xl border border-dashed border-accent/60 bg-card px-4 py-7 text-center text-sm text-muted-foreground transition-all duration-300 hover:border-accent hover:bg-accent/5">
        <span className="grid h-12 w-12 place-items-center rounded-full border border-accent/40 bg-accent/10 text-accent transition-transform duration-300 group-hover:scale-110">
          <UploadIcon size={22} />
        </span>
        <span>{files.length ? `${files.length} ${t("files selected")}` : t("Choose photos or videos")}</span>
        <input ref={input} type="file" multiple accept="image/*,video/mp4,video/webm,video/quicktime" className="sr-only" onChange={(e) => setFiles(Array.from(e.target.files ?? []).slice(0, 10))} />
      </label>
      {progress !== null && (
        <div className="h-2 overflow-hidden rounded-full bg-secondary" role="progressbar" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full bg-gradient-to-r from-accent to-rose transition-[width]" style={{ width: `${progress * 100}%` }} />
        </div>
      )}
      {message && (
        <p className={message.ok ? "text-sm text-primary" : "text-sm text-destructive"} role="status">
          {message.text}
        </p>
      )}
      <Button type="submit" variant="solid" disabled={!files.length || progress !== null} className="w-full uppercase tracking-[0.2em]">
        {progress !== null ? `${t("Uploading...")} ${Math.round(progress * 100)}%` : t("Upload")}
      </Button>
    </form>
  );
}

export function GuestGallery() {
  const c = useContent();
  const { t } = usePrefs();
  const { slug = "" } = useParams<{ slug: string }>();
  const [open, setOpen] = useState(false);
  const [uploads, setUploads] = useState<PublicUpload[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const telegram = safeHref(c.guestGallery.telegramBot);

  useEffect(() => {
    if (!open) return;
    const ctrl = new AbortController();
    setLoading(true);
    setError(false);
    publicApi
      .guestUploads(slug, ctrl.signal)
      .then(setUploads)
      .catch((e) => e.name !== "AbortError" && setError(true))
      .finally(() => !ctrl.signal.aborted && setLoading(false));
    return () => ctrl.abort();
  }, [open, slug]);

  const msg = "py-12 text-center text-sm text-muted-foreground";

  return (
    <Section id={ids.guestGallery} width="5xl">
      <SectionTitle eyebrow="Share the joy" title="Guest Gallery" subtitle="Captured a moment you love? Share your photos and videos with us." />
      <Reveal className="stationery mx-auto grid max-w-3xl overflow-hidden rounded-3xl bg-card shadow-soft md:grid-cols-[1fr_1.2fr]">
        {/* Left: description band */}
        <div className="relative hidden flex-col justify-center gap-4 bg-secondary/50 p-9 text-left md:flex">
          <span className="eyebrow-caps text-accent">{t("Guest Gallery")}</span>
          <p className="text-base leading-relaxed text-muted-foreground">{t("Captured a moment you love? Share your photos and videos with us.")}</p>
          <div className="mt-2 flex items-center gap-3" aria-hidden="true">
            <span className="h-px w-10 bg-accent/50" />
            <span className="rotate-45 text-accent text-sm">◆</span>
          </div>
          <div className="mt-2 flex flex-col gap-3">
            <button type="button" onClick={() => setOpen(true)} className="w-fit rounded-full border border-accent/60 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-primary transition-colors hover:bg-accent/10">
              {t("View all photos")}
            </button>
            {telegram && (
              <a href={telegram} target="_blank" rel="noopener noreferrer" className="w-fit rounded-full border border-accent/60 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-primary transition-colors hover:bg-accent/10">
                {t("Send photos on Telegram")}
              </a>
            )}
          </div>
        </div>

        {/* Right: upload form */}
        <div className="p-6 text-center sm:p-9">
          <p className="eyebrow-caps text-accent md:hidden">{t("Guest Gallery")}</p>
          <UploadForm />
          <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-center md:hidden">
            <button type="button" onClick={() => setOpen(true)} className={pillClass}>
              {t("View all photos")}
            </button>
            {telegram && (
              <a href={telegram} target="_blank" rel="noopener noreferrer" className={pillClass}>
                {t("Send photos on Telegram")}
              </a>
            )}
          </div>
        </div>
      </Reveal>

      {open && (
        <Modal label={t("Guest photos")} onClose={close} overlayClassName="bg-black/85">
          <div className="max-h-[88svh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-background p-3 sm:p-6">
            <h3 className="mb-4 pr-8 font-display text-xl font-medium text-primary sm:text-2xl">
              {t("Guest photos")}
              {uploads.length > 0 ? ` (${uploads.length})` : ""}
            </h3>
            {loading && <p className={msg}>{t("Loading photos...")}</p>}
            {error && !loading && <p className={msg}>{t("Could not load the photos. Please try again later.")}</p>}
            {!loading && !error && uploads.length === 0 && <p className={msg}>{t("No photos have been shared yet. Be the first!")}</p>}
            <div className="flex flex-col gap-6 sm:gap-8">
              {uploads.map((p, i) => (
                <figure key={p.id} className="flex flex-col gap-2 sm:gap-3">
                  {p.kind === "video" ? (
                    <video src={p.url} controls playsInline preload="metadata" className="h-auto w-full rounded-xl bg-black" />
                  ) : (
                    <Img src={p.url} sizes="(min-width: 768px) 720px, 100vw" alt={p.sender ? `${t("Photo shared by")} ${p.sender}` : `${t("Guest photo")} ${i + 1}`} className="h-auto w-full rounded-xl bg-secondary/30 object-contain" />
                  )}
                  <figcaption className="flex items-center justify-between gap-3">
                    <p className="min-w-0 truncate text-xs text-muted-foreground sm:text-sm">
                      {p.sender && (
                        <>
                          {t("Shared by")} <span className="font-medium text-foreground">{p.sender}</span>
                        </>
                      )}
                    </p>
                    <button
                      type="button"
                      onClick={() => downloadFile(p.url, `wedding-${p.id}${p.url.slice(p.url.lastIndexOf("."))}`)}
                      className="min-h-11 shrink-0 rounded-full border border-accent/70 px-4 text-xs font-semibold text-primary transition-colors hover:border-accent hover:bg-accent/10 sm:text-sm"
                    >
                      {t("Download")}
                    </button>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </Modal>
      )}
    </Section>
  );
}
