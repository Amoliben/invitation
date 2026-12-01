import { useEffect, useState } from "react";
import type { Media, MediaKind } from "../../../../shared/content.ts";
import { adminApi, ApiError } from "../../lib/api";
import { MediaThumb, UploadButton } from "../MediaPicker";
import { Btn, Empty, errorText, formatBytes, formatDate, PageHeader, useToast, pillCls } from "../ui";

const filters: (MediaKind | "all")[] = ["all", "image", "video", "audio"];

export function MediaLibrary() {
  const [items, setItems] = useState<Media[] | null>(null);
  const [filter, setFilter] = useState<MediaKind | "all">("all");
  const toast = useToast();

  useEffect(() => {
    adminApi.media().then(setItems).catch((e) => toast(errorText(e), true));
  }, [toast]);

  async function remove(m: Media) {
    if (!confirm(`Delete "${m.originalName}"?`)) return;
    try {
      await adminApi.deleteMedia(m.id);
    } catch (e) {
      if (!(e instanceof ApiError && e.status === 409)) return toast(errorText(e), true);
      if (!confirm(`${e.message}\n\nDelete anyway? It will disappear from the site.`)) return;
      await adminApi.deleteMedia(m.id, true).catch((err) => toast(errorText(err), true));
    }
    setItems((list) => list?.filter((x) => x.id !== m.id) ?? null);
    toast("Deleted");
  }

  const shown = items?.filter((m) => filter === "all" || m.kind === filter) ?? [];

  return (
    <>
      <PageHeader
        title="Media library"
        subtitle="Photos, videos and music used on the site. Upload here, then pick them in Site content."
        actions={<UploadButton kinds={["image", "video", "audio"]} label="Upload files" onUploaded={(m) => setItems((prev) => [...m, ...(prev ?? [])])} />}
      />
      <div className="-mx-4 mb-4 flex gap-1 overflow-x-auto px-4 sm:mx-0 sm:px-0">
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
      {items === null ? (
        <Empty>Loading…</Empty>
      ) : shown.length === 0 ? (
        <Empty>No files yet.</Empty>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {shown.map((m) => (
            <figure key={m.id} className="overflow-hidden rounded-xl border border-border bg-card">
              <a href={m.url} target="_blank" rel="noreferrer">
                <MediaThumb url={m.url} kind={m.kind} className="aspect-square w-full" />
              </a>
              <figcaption className="space-y-1 p-2.5">
                <p className="truncate text-sm font-medium" title={m.originalName}>{m.originalName}</p>
                <p className="text-xs text-muted-foreground">
                  {m.kind} · {formatBytes(m.size)}
                </p>
                <p className="text-xs text-muted-foreground">{formatDate(m.createdAt)}</p>
                <div className="flex gap-1 pt-1">
                  <Btn
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      navigator.clipboard?.writeText(m.url);
                      toast("URL copied");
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
