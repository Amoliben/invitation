import { useCallback, useEffect, useState } from "react";
import type { ModerationStatus, RsvpRecord } from "../../../../shared/content.ts";
import { adminApi } from "../../lib/api";
import { useAuth } from "../auth";
import { Badge, Btn, Card, Empty, errorText, formatDate, Input, inputCls, PageHeader, statusTone, useToast } from "../ui";

export function Rsvps() {
  const [rows, setRows] = useState<RsvpRecord[] | null>(null);
  const [attending, setAttending] = useState("");
  const [wish, setWish] = useState("");
  const [q, setQ] = useState("");
  const toast = useToast();
  const { slug } = useAuth();

  const load = useCallback(() => {
    adminApi.rsvps(slug, { attending, wish, q }).then(setRows).catch((e) => toast(errorText(e), true));
  }, [slug, attending, wish, q, toast]);

  useEffect(() => {
    const id = window.setTimeout(load, 250);
    return () => window.clearTimeout(id);
  }, [load]);

  async function setStatus(r: RsvpRecord, s: ModerationStatus) {
    try {
      const updated = await adminApi.setWishStatus(slug, r.id, s);
      setRows((list) => list?.map((x) => (x.id === r.id ? updated : x)) ?? null);
    } catch (e) {
      toast(errorText(e), true);
    }
  }

  async function remove(r: RsvpRecord) {
    if (!confirm(`Delete the RSVP from ${r.name}?`)) return;
    try {
      await adminApi.deleteRsvp(slug, r.id);
      setRows((list) => list?.filter((x) => x.id !== r.id) ?? null);
    } catch (e) {
      toast(errorText(e), true);
    }
  }

  async function exportCsv() {
    try {
      const blob = await adminApi.exportRsvps(slug);
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "rsvps.csv";
      a.click();
      URL.revokeObjectURL(a.href);
    } catch (e) {
      toast(errorText(e), true);
    }
  }

  const guests = rows?.filter((r) => r.attending === "yes").reduce((n, r) => n + r.guests, 0) ?? 0;

  return (
    <>
      <PageHeader
        title="RSVPs & Wishes"
        subtitle={rows ? `${rows.length} responses · ${guests} guests attending` : "Loading responses…"}
        actions={<Btn variant="secondary" onClick={exportCsv}>Export CSV</Btn>}
      />
      <Card>
        <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
          <Input placeholder="Search by name, phone, or message…" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className={inputCls} value={attending} onChange={(e) => setAttending(e.target.value)} aria-label="Attending status">
            <option value="">All attendees</option>
            <option value="yes">Attending</option>
            <option value="no">Declined</option>
          </select>
          <select className={inputCls} value={wish} onChange={(e) => setWish(e.target.value)} aria-label="Wish status">
            <option value="">Any wish status</option>
            <option value="pending">Wish pending review</option>
            <option value="approved">Wish approved</option>
            <option value="rejected">Wish hidden</option>
          </select>
        </div>
        {rows === null ? (
          <Empty>Loading…</Empty>
        ) : rows.length === 0 ? (
          <Empty>No responses match your filters.</Empty>
        ) : (
          <ul className="divide-y divide-border">
            {rows.map((r) => (
              <li key={r.id} className="grid gap-3 py-4 sm:grid-cols-[1fr_auto]">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-semibold">{r.name}</span>
                    <Badge tone={r.attending === "yes" ? "green" : "gray"}>
                      {r.attending === "yes" ? `Attending · ${r.guests} ${r.guests === 1 ? "person" : "people"}` : "Declined"}
                    </Badge>
                    {r.wish && <Badge tone={statusTone[r.wishStatus]}>wish {r.wishStatus}</Badge>}
                  </div>
                  {r.wish && (
                    <p className="mt-1.5 rounded-md bg-secondary/60 px-3 py-2 text-sm text-muted-foreground">
                      "{r.wish}"
                    </p>
                  )}
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    {formatDate(r.createdAt)}
                    {r.phone && <> · <a href={`tel:${r.phone}`} className="hover:underline">{r.phone}</a></>}
                  </p>
                </div>
                <div className="flex flex-wrap items-start gap-1.5 sm:justify-end">
                  {r.wish && r.wishStatus !== "approved" && <Btn size="sm" variant="secondary" onClick={() => setStatus(r, "approved")}>✓ Show wish</Btn>}
                  {r.wish && r.wishStatus !== "rejected" && <Btn size="sm" variant="secondary" onClick={() => setStatus(r, "rejected")}>✕ Hide wish</Btn>}
                  <Btn size="sm" variant="ghost" className="text-destructive" onClick={() => remove(r)}>Delete</Btn>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
