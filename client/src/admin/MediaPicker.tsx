import { useEffect, useRef, useState } from "react";
import type { Media, MediaKind } from "../../../shared/content.ts";
import { Modal } from "../components/Modal";
import { adminApi } from "../lib/api";
import { useAuth } from "./auth";
import { cx } from "../lib/hooks";
import { Img } from "../components/Img";
import { Btn, Empty, errorText, useToast } from "./ui";

const accept: Record<MediaKind, string> = {
  image: "image/jpeg,image/png,image/webp,image/gif,image/avif",
  video: "video/mp4,video/webm,video/quicktime",
  audio: "audio/*",
};

export function MediaThumb({ url, kind, className }: { url: string; kind: MediaKind; className?: string }) {
  if (kind === "video") return <video src={`${url}#t=0.5`} muted preload="metadata" className={cx("bg-black object-cover", className)} />;
  if (kind === "audio")
    return <div className={cx("grid place-items-center bg-secondary text-3xl text-muted-foreground", className)}>♫</div>;
  return <Img src={url} sizes="240px" alt="" className={cx("object-cover", className)} />;
}

/** Upload button with progress bar. Calls onUploaded with the new library items. */
export function UploadButton({ kinds, onUploaded, label = "Upload" }: { kinds: MediaKind[]; onUploaded: (m: Media[]) => void; label?: string }) {
  const toast = useToast();
  const { slug } = useAuth();
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);

  async function upload(files: File[]) {
    if (!files.length) return;
    setProgress(0);
    try {
      const created = await adminApi.uploadMedia(slug, files, setProgress);
      onUploaded(created);
      toast(`Uploaded ${created.length} file${created.length > 1 ? "s" : ""}`);
    } catch (e) {
      toast(errorText(e), true);
    } finally {
      setProgress(null);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <>
      <Btn onClick={() => input.current?.click()} disabled={progress !== null}>
        {progress !== null ? `Uploading ${Math.round(progress * 100)}%` : label}
      </Btn>
      <input ref={input} type="file" multiple accept={kinds.map((k) => accept[k]).join(",")} className="hidden" onChange={(e) => upload(Array.from(e.target.files ?? []))} />
    </>
  );
}

/** Modal to pick one or several items from the media library (or upload new ones). */
export function MediaPicker({
  kind,
  multiple = false,
  onPick,
  onClose,
}: {
  kind: MediaKind | MediaKind[];
  multiple?: boolean;
  onPick: (items: Media[]) => void;
  onClose: () => void;
}) {
  const kinds = Array.isArray(kind) ? kind : [kind];
  const [items, setItems] = useState<Media[] | null>(null);
  const [selected, setSelected] = useState<number[]>([]);
  const toast = useToast();
  const { slug } = useAuth();

  useEffect(() => {
    adminApi
      .media(slug)
      .then((all) => setItems(all.filter((m) => kinds.includes(m.kind))))
      .catch((e) => toast(errorText(e), true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const toggle = (m: Media) => {
    if (!multiple) {
      onPick([m]);
      onClose();
      return;
    }
    setSelected((s) => (s.includes(m.id) ? s.filter((x) => x !== m.id) : [...s, m.id]));
  };

  return (
    <Modal label="Media library" onClose={onClose} overlayClassName="bg-black/70">
      <div className="fixed inset-0 flex flex-col overflow-hidden bg-background sm:static sm:max-h-[85svh] sm:w-full sm:max-w-4xl sm:rounded-xl sm:shadow-elegant">
        <div className="flex items-center justify-between gap-3 border-b border-border p-4 pr-16 pt-[max(1rem,env(safe-area-inset-top))]">
          <h2 className="font-sans text-lg font-semibold">Choose {kinds.join(" / ")}</h2>
          <UploadButton kinds={kinds} onUploaded={(m) => setItems((prev) => [...m.filter((x) => kinds.includes(x.kind)), ...(prev ?? [])])} />
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          {items === null ? (
            <Empty>Loading…</Empty>
          ) : items.length === 0 ? (
            <Empty>No files yet. Upload one above.</Empty>
          ) : (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
              {items.map((m) => {
                const idx = selected.indexOf(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => toggle(m)}
                    className={cx("relative overflow-hidden rounded-lg border-2 text-left", idx >= 0 ? "border-accent" : "border-transparent hover:border-border")}
                    title={m.originalName}
                  >
                    <MediaThumb url={m.url} kind={m.kind} className="aspect-square w-full" />
                    {idx >= 0 && <span className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-accent text-xs font-bold text-accent-foreground">{idx + 1}</span>}
                    <span className="block truncate px-1 py-0.5 text-xs text-muted-foreground">{m.originalName}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
        {multiple && (
          <div className="flex justify-end gap-2 border-t border-border p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <Btn variant="secondary" onClick={onClose}>Cancel</Btn>
            <Btn
              disabled={!selected.length}
              onClick={() => {
                onPick(selected.map((id) => items!.find((m) => m.id === id)!));
                onClose();
              }}
            >
              Add {selected.length || ""} selected
            </Btn>
          </div>
        )}
      </div>
    </Modal>
  );
}
