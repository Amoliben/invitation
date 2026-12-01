import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { DashboardStats } from "../../../../shared/content.ts";
import { adminApi } from "../../lib/api";
import { Badge, Card, Empty, errorText, formatBytes, formatDate, PageHeader, useToast } from "../ui";

function Stat({ label, value, to, note }: { label: string; value: string | number; to?: string; note?: string }) {
  const body = (
    <div className="rounded-xl border border-border bg-card p-4 transition-colors hover:border-accent">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 text-3xl font-semibold tabular-nums text-foreground">{value}</p>
      {note && <p className="mt-1 text-xs text-muted-foreground">{note}</p>}
    </div>
  );
  return to ? <Link to={to}>{body}</Link> : body;
}

export function Dashboard() {
  const [s, setS] = useState<DashboardStats | null>(null);
  const toast = useToast();
  useEffect(() => {
    adminApi.dashboard().then(setS).catch((e) => toast(errorText(e), true));
  }, [toast]);

  if (!s) return <Empty>Loading…</Empty>;
  return (
    <>
      <PageHeader title="Dashboard" subtitle="An overview of responses and uploads." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Guests attending" value={s.rsvps.guests} note={`${s.rsvps.attending} RSVPs said yes`} to="/admin/rsvps" />
        <Stat label="Declined" value={s.rsvps.declined} to="/admin/rsvps" />
        <Stat label="Wishes to review" value={s.wishesPending} to="/admin/rsvps" />
        <Stat label="Guest uploads to review" value={s.guestUploads.pending} note={`${s.guestUploads.total} total`} to="/admin/guest-uploads" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[2fr_1fr]">
        <Card title="Latest RSVPs" actions={<Link to="/admin/rsvps" className="inline-flex min-h-11 min-w-11 items-center justify-end text-sm text-primary hover:underline sm:min-h-0">See all</Link>}>
          {s.latestRsvps.length === 0 ? (
            <Empty>No responses yet.</Empty>
          ) : (
            <ul className="divide-y divide-border">
              {s.latestRsvps.map((r) => (
                <li key={r.id} className="flex items-center gap-3 py-2.5">
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">{r.name}</span>
                  <Badge tone={r.attending === "yes" ? "green" : "gray"}>{r.attending === "yes" ? `Yes · ${r.guests}` : "No"}</Badge>
                  <span className="hidden text-xs text-muted-foreground sm:inline">{formatDate(r.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="Storage">
          <p className="text-3xl font-semibold tabular-nums">{formatBytes(s.media.bytes)}</p>
          <p className="mt-1 text-sm text-muted-foreground">{s.media.count} library files + {s.guestUploads.total} guest uploads</p>
          <div className="mt-3 flex flex-col text-sm">
            <Link to="/admin/content" className="inline-flex min-h-11 items-center text-primary hover:underline sm:min-h-8">Edit site content →</Link>
            <Link to="/admin/media" className="inline-flex min-h-11 items-center text-primary hover:underline sm:min-h-8">Upload photos & videos →</Link>
          </div>
        </Card>
      </div>
    </>
  );
}
