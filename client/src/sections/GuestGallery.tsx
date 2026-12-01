import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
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
      const r = await publicApi.uploadGuest(files, sender, setProgress);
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
    <form onSubmit={submit} className="mt-5 grid gap-3 text-left">
      <input
        type="text"
        value={sender}
        onChange={(e) => setSender(e.target.value)}
        maxLength={80}
        placeholder={t("Your name (optional)")}
        className="min-h-11 w-full rounded-xl border border-input bg-card px-4 py-2.5 text-base text-foreground outline-none focus:border-accent"
      />
      <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-accent/60 bg-card px-4 py-5 text-center text-sm text-muted-foreground transition-colors hover:bg-accent/5">
        <UploadIcon size={26} className="text-accent" />
        <span>{files.length ? `${files.length} ${t("files selected")}` : t("Choose photos or videos")}</span>
        <input ref={input} type="file" multiple accept="image/*,video/mp4,video/webm,video/quicktime" className="sr-only" onChange={(e) => setFiles(Array.from(e.target.files ?? []).slice(0, 10))} />
      </label>
      {progress !== null && (
        <div className="h-2 overflow-hidden rounded-full bg-secondary" role="progressbar" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full bg-accent transition-[width]" style={{ width: `${progress * 100}%` }} />
        </div>
      )}
      {message && (
        <p className={message.ok ? "text-sm text-primary" : "text-sm text-destructive"} role="status">
          {message.text}
        </p>
      )}
      <Button type="submit" variant="solid" disabled={!files.length || progress !== null} className="w-full uppercase tracking-wider">
        {progress !== null ? `${t("Uploading...")} ${Math.round(progress * 100)}%` : t("Upload")}
      </Button>
    </form>
  );
}

export function GuestGallery() {
  const c = useContent();
  const { t } = usePrefs();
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
      .guestUploads(ctrl.signal)
      .then(setUploads)
      .catch((e) => e.name !== "AbortError" && setError(true))
      .finally(() => !ctrl.signal.aborted && setLoading(false));
    return () => ctrl.abort();
  }, [open]);

  const msg = "py-12 text-center text-sm text-muted-foreground";

  return (
    <Section id={ids.guestGallery}>
      <SectionTitle eyebrow="Share the joy" title="Guest Gallery" subtitle="Captured a moment you love? Share your photos and videos with us." />
      <Reveal className="mx-auto max-w-xl rounded-2xl border border-accent/40 bg-secondary/30 px-5 py-8 text-center sm:rounded-3xl sm:px-10 sm:py-10">
        <p className="text-base font-medium text-primary sm:text-lg">{t("Share your photos")}</p>
        <UploadForm />
        <div className="mt-5 flex flex-col items-center gap-2.5 sm:flex-row sm:justify-center sm:gap-3">
          <button type="button" onClick={() => setOpen(true)} className={pillClass}>
            {t("View all photos")}
          </button>
          {telegram && (
            <a href={telegram} target="_blank" rel="noopener noreferrer" className={pillClass}>
              {t("Send photos on Telegram")}
            </a>
          )}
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
                      className="min-h-11 shrink-0 rounded-full border border-accent px-4 text-xs font-semibold text-primary transition-colors hover:bg-accent/15 sm:text-sm"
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
