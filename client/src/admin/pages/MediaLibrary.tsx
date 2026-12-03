import { useEffect, useState } from "react";
import type { Media, MediaKind } from "../../../../shared/content.ts";
import { adminApi, ApiError } from "../../lib/api";
import { useAuth } from "../auth";
import { MediaThumb, UploadButton } from "../MediaPicker";
import { Btn, Empty, errorText, formatBytes, formatDate, PageHeader, useToast, pillCls } from "../ui";

const filters: (MediaKind | "all")[] = ["all", "image", "video", "audio"];

export function MediaLibrary() {
  const [items, setItems] = useState<Media[] | null>(null);
  const [filter, setFilter] = useState<MediaKind | "all">("all");
  const toast = useToast();
  const { slug } = useAuth();

  useEffect(() => {
    adminApi.media(slug).then(setItems).catch((e) => toast(errorText(e), true));
  }, [toast, slug]);

  async function remove(m: Media) {
    if (!confirm(`Delete "${m.originalName}"?`)) return;
    try {
      await adminApi.deleteMedia(slug, m.id);
    } catch (e) {
      if (!(e instanceof ApiError && e.status === 409)) return toast(errorText(e), true);
      if (!confirm(`${e.message}\n\nDelete anyway? It will disappear from the site.`)) return;
      await adminApi.deleteMedia(slug, m.id, true).catch((err) => toast(errorText(err), true));
    }
    setItems((list) => list?.filter((x) => x.id !== m.id) ?? null);
    toast("Deleted");
  }

  const shown = items?.filter((m) => filter === "all" || m.kind === filter) ?? [];

  return (
    <>
      <PageHeader
        title="Media Library"
        subtitle="Photos, videos, and audio used throughout your wedding site. Upload here, then select them in Site Content."
        actions={<UploadButton kinds={["image", "video", "audio"]} label="Upload files" onUploaded={(m) => setItems((prev) => [...m, ...(prev ?? [])])} />}
      />
      <div className="-mx-4 mb-5 flex gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <div className="inline-flex gap-1 rounded-lg bg-secondary p-1">
          {filters.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={pillCls(filter === f)}
            >
              {f}
            </button>
          ))}
        </div>
      </div>
      {items === null ? (
        <Empty>Loading…</Empty>
      ) : shown.length === 0 ? (
        <Empty>No files in this category yet.</Empty>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {shown.map((m) => (
            <figure key={m.id} className="overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-all hover:border-accent/60 hover:shadow-md">
              <a href={m.url} target="_blank" rel="noreferrer">
                <MediaThumb url={m.url} kind={m.kind} className="aspect-square w-full" />
              </a>
              <figcaption className="space-y-1.5 p-3">
                <p className="truncate text-sm font-semibold" title={m.originalName}>{m.originalName}</p>
                <p className="text-xs text-muted-foreground">
                  {m.kind} · {formatBytes(m.size)}
                </p>
                <p className="text-xs text-muted-foreground">{formatDate(m.createdAt)}</p>
                <div className="flex gap-1.5 border-t border-border pt-2">
                  <Btn
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      navigator.clipboard?.writeText(m.url);
                      toast("URL copied to clipboard");
                    }}
                  >
                    Copy URL
                  </Btn>
                  <Btn size="sm" variant="ghost" className="text-destructive" onClick={() => remove(m)}>
                    Delete
                  </Btn>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </>
  );
}
