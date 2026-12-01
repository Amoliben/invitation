import { useEffect, useState } from "react";
import type { GuestUpload, ModerationStatus } from "../../../../shared/content.ts";
import { adminApi } from "../../lib/api";
import { MediaThumb } from "../MediaPicker";
import { Badge, Btn, Empty, errorText, formatBytes, formatDate, PageHeader, statusTone, useToast, pillCls } from "../ui";

const tabs: (ModerationStatus | "all")[] = ["pending", "approved", "rejected", "all"];

export function GuestUploads() {
  const [tab, setTab] = useState<ModerationStatus | "all">("pending");
  const [items, setItems] = useState<GuestUpload[] | null>(null);
  const toast = useToast();

  useEffect(() => {
    setItems(null);
    adminApi
      .guestUploads(tab === "all" ? undefined : tab)
      .then(setItems)
      .catch((e) => toast(errorText(e), true));
  }, [tab, toast]);

  async function setStatus(u: GuestUpload, s: ModerationStatus) {
    try {
      const updated = await adminApi.setGuestStatus(u.id, s);
      setItems((list) => (tab === "all" ? list?.map((x) => (x.id === u.id ? updated : x)) : list?.filter((x) => x.id !== u.id)) ?? null);
    } catch (e) {
      toast(errorText(e), true);
    }
  }

  async function toGallery(u: GuestUpload) {
    try {
      await adminApi.guestToGallery(u.id);
      toast("Added to the main gallery");
    } catch (e) {
      toast(errorText(e), true);
    }
  }

  async function remove(u: GuestUpload) {
    if (!confirm("Delete this upload permanently?")) return;
    try {
      await adminApi.deleteGuestUpload(u.id);
      setItems((list) => list?.filter((x) => x.id !== u.id) ?? null);
    } catch (e) {
      toast(errorText(e), true);
    }
  }

  return (
    <>
      <PageHeader title="Guest uploads" subtitle="Photos and videos guests shared from the site. Approved items appear in the Guest Gallery." />
      <div className="-mx-4 mb-4 flex gap-1 overflow-x-auto px-4 sm:mx-0 sm:px-0">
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
      {items === null ? (
        <Empty>Loading…</Empty>
      ) : items.length === 0 ? (
        <Empty>Nothing here.</Empty>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((u) => (
            <figure key={u.id} className="overflow-hidden rounded-xl border border-border bg-card">
              {u.kind === "video" ? (
                <video src={u.url} controls preload="metadata" className="aspect-square w-full bg-black object-contain" />
              ) : (
                <a href={u.url} target="_blank" rel="noreferrer">
                  <MediaThumb url={u.url} kind="image" className="aspect-square w-full" />
                </a>
              )}
              <figcaption className="space-y-1.5 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-medium">{u.sender || "Anonymous"}</span>
                  <Badge tone={statusTone[u.status]}>{u.status}</Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  {u.kind} · {formatBytes(u.size)} · {formatDate(u.createdAt)}
                </p>
                <div className="flex flex-wrap gap-1 pt-1">
                  {u.status !== "approved" && <Btn size="sm" onClick={() => setStatus(u, "approved")}>Approve</Btn>}
                  {u.status !== "rejected" && <Btn size="sm" variant="secondary" onClick={() => setStatus(u, "rejected")}>Reject</Btn>}
                  <Btn size="sm" variant="secondary" onClick={() => toGallery(u)}>To gallery</Btn>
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
