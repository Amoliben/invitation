import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { DashboardStats } from "../../../../shared/content.ts";
import { adminApi } from "../../lib/api";
import { useAuth } from "../auth";
import { Badge, Card, Empty, errorText, formatBytes, formatDate, PageHeader, useToast } from "../ui";

function Stat({ label, value, to, note }: { label: string; value: string | number; to?: string; note?: string }) {
  const body = (
    <div className="rounded-xl border border-border bg-card p-5 transition-all hover:border-accent/60 hover:shadow-sm">
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <p className="mt-2 text-4xl font-semibold tabular-nums text-foreground">{value}</p>
      {note && <p className="mt-1.5 text-sm text-muted-foreground">{note}</p>}
    </div>
  );
  return to ? <Link to={to}>{body}</Link> : body;
}

export function Dashboard() {
  const [s, setS] = useState<DashboardStats | null>(null);
  const toast = useToast();
  const { slug } = useAuth();
  const base = `/${slug}/admin`;
  useEffect(() => {
    adminApi.dashboard(slug).then(setS).catch((e) => toast(errorText(e), true));
  }, [toast, slug]);

  if (!s) return <Empty>Loading…</Empty>;
  return (
    <>
      <PageHeader title="Dashboard" subtitle="Overview of guest responses and uploaded content." />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Guests attending" value={s.rsvps.guests} note={`from ${s.rsvps.attending} RSVPs`} to={`${base}/rsvps`} />
        <Stat label="Declined" value={s.rsvps.declined} to={`${base}/rsvps`} />
        <Stat label="Wishes to review" value={s.wishesPending} to={`${base}/rsvps`} />
        <Stat label="Uploads to review" value={s.guestUploads.pending} note={`${s.guestUploads.total} total uploads`} to={`${base}/guest-uploads`} />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[2fr_1fr]">
        <Card title="Latest RSVPs" actions={<Link to={`${base}/rsvps`} className="inline-flex min-h-11 min-w-11 items-center justify-end text-sm font-medium text-primary hover:underline sm:min-h-0">View all →</Link>}>
          {s.latestRsvps.length === 0 ? (
            <Empty>No responses yet.</Empty>
          ) : (
            <ul className="divide-y divide-border">
              {s.latestRsvps.map((r) => (
                <li key={r.id} className="flex items-center gap-3 py-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-semibold text-muted-foreground">
                    {r.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">{r.name}</span>
                  <Badge tone={r.attending === "yes" ? "green" : "gray"}>{r.attending === "yes" ? `Yes · ${r.guests}` : "No"}</Badge>
                  <span className="hidden text-xs text-muted-foreground sm:inline">{formatDate(r.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <div className="space-y-6">
          <Card title="Storage">
            <p className="text-4xl font-semibold tabular-nums text-foreground">{formatBytes(s.media.bytes)}</p>
            <p className="mt-2 text-sm text-muted-foreground">{s.media.count} library files · {s.guestUploads.total} guest uploads</p>
            <div className="mt-4 flex flex-col gap-1 border-t border-border pt-4 text-sm">
              <Link to={`${base}/content`} className="inline-flex min-h-11 items-center gap-1.5 text-primary hover:underline sm:min-h-8">
                <span>✎</span> Edit site content →
              </Link>
              <Link to={`${base}/media`} className="inline-flex min-h-11 items-center gap-1.5 text-primary hover:underline sm:min-h-8">
                <span>⬆</span> Upload photos &amp; videos →
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
