import { useEffect, useState } from "react";
import type { GuestUpload, ModerationStatus } from "../../../../shared/content.ts";
import { adminApi } from "../../lib/api";
import { useAuth } from "../auth";
import { MediaThumb } from "../MediaPicker";
import { Badge, Btn, Empty, errorText, formatBytes, formatDate, PageHeader, statusTone, useToast, pillCls } from "../ui";

const tabs: (ModerationStatus | "all")[] = ["pending", "approved", "rejected", "all"];

export function GuestUploads() {
  const [tab, setTab] = useState<ModerationStatus | "all">("pending");
  const [items, setItems] = useState<GuestUpload[] | null>(null);
  const toast = useToast();
  const { slug } = useAuth();

  useEffect(() => {
    setItems(null);
    adminApi
      .guestUploads(slug, tab === "all" ? undefined : tab)
      .then(setItems)
      .catch((e) => toast(errorText(e), true));
  }, [tab, toast, slug]);

  async function setStatus(u: GuestUpload, s: ModerationStatus) {
    try {
      const updated = await adminApi.setGuestStatus(slug, u.id, s);
      setItems((list) => (tab === "all" ? list?.map((x) => (x.id === u.id ? updated : x)) : list?.filter((x) => x.id !== u.id)) ?? null);
    } catch (e) {
      toast(errorText(e), true);
    }
  }

  async function toGallery(u: GuestUpload) {
    try {
      await adminApi.guestToGallery(slug, u.id);
      toast("Added to the main gallery");
    } catch (e) {
      toast(errorText(e), true);
    }
  }

  async function remove(u: GuestUpload) {
    if (!confirm("Delete this upload permanently?")) return;
    try {
      await adminApi.deleteGuestUpload(slug, u.id);
      setItems((list) => list?.filter((x) => x.id !== u.id) ?? null);
    } catch (e) {
      toast(errorText(e), true);
    }
  }

  return (
    <>
      <PageHeader title="Guest Uploads" subtitle="Photos and videos shared by your guests. Approve items to show them in the Guest Gallery section." />
      <div className="-mx-4 mb-5 flex gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <div className="inline-flex gap-1 rounded-lg bg-secondary p-1">
          {tabs.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={pillCls(tab === t)}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
      {items === null ? (
        <Empty>Loading…</Empty>
      ) : items.length === 0 ? (
        <Empty>No uploads in this category.</Empty>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((u) => (
            <figure key={u.id} className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
              {u.kind === "video" ? (
                <video src={u.url} controls preload="metadata" className="aspect-square w-full bg-black object-contain" />
              ) : (
                <a href={u.url} target="_blank" rel="noreferrer">
                  <MediaThumb url={u.url} kind="image" className="aspect-square w-full" />
                </a>
              )}
              <figcaption className="space-y-2 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-semibold">{u.sender || "Anonymous"}</span>
                  <Badge tone={statusTone[u.status]}>{u.status}</Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  {u.kind} · {formatBytes(u.size)}
                </p>
                <p className="text-xs text-muted-foreground">{formatDate(u.createdAt)}</p>
                <div className="flex flex-wrap gap-1.5 border-t border-border pt-2">
                  {u.status !== "approved" && <Btn size="sm" onClick={() => setStatus(u, "approved")}>✓ Approve</Btn>}
                  {u.status !== "rejected" && <Btn size="sm" variant="secondary" onClick={() => setStatus(u, "rejected")}>✕ Reject</Btn>}
                  <Btn size="sm" variant="secondary" onClick={() => toGallery(u)}>→ To gallery</Btn>
                  <Btn size="sm" variant="ghost" className="text-destructive" onClick={() => remove(u)}>Delete</Btn>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </>
  );
}
