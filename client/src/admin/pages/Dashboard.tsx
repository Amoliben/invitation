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

function ShareCard({ slug }: { slug: string }) {
  const [copied, setCopied] = useState<"link" | "whatsapp" | null>(null);
  const siteUrl = `${window.location.origin}/${slug}`;

  function copy() {
    navigator.clipboard?.writeText(siteUrl).then(() => {
      setCopied("link");
      setTimeout(() => setCopied(null), 2500);
    });
  }

  function shareWhatsApp() {
    const msg = encodeURIComponent(`You're invited! View our wedding invitation: ${siteUrl}`);
    window.open(`https://wa.me/?text=${msg}`, "_blank", "noopener,noreferrer");
    setCopied("whatsapp");
    setTimeout(() => setCopied(null), 2500);
  }

  function shareTelegram() {
    const msg = encodeURIComponent(`You're invited! View our wedding invitation: ${siteUrl}`);
    window.open(`https://t.me/share/url?url=${encodeURIComponent(siteUrl)}&text=${msg}`, "_blank", "noopener,noreferrer");
  }

  return (
    <Card title="Share your invitation">
      <div className="mb-3 flex items-center gap-2 rounded-xl border border-border bg-secondary/40 px-3 py-2.5">
        <span className="min-w-0 flex-1 truncate font-mono text-xs text-muted-foreground">{siteUrl}</span>
        <button
          type="button"
          onClick={copy}
          className="shrink-0 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition hover:border-accent hover:text-accent"
        >
          {copied === "link" ? "✓ Copied!" : "Copy"}
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={shareWhatsApp}
          className="flex items-center gap-1.5 rounded-xl bg-[#25D366]/10 px-4 py-2 text-sm font-medium text-[#128C7E] transition hover:bg-[#25D366]/20"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
          WhatsApp
        </button>
        <button
          type="button"
          onClick={shareTelegram}
          className="flex items-center gap-1.5 rounded-xl bg-[#229ED9]/10 px-4 py-2 text-sm font-medium text-[#229ED9] transition hover:bg-[#229ED9]/20"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>
          Telegram
        </button>
        <a
          href={`/${slug}`}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-1.5 rounded-xl border border-border px-4 py-2 text-sm font-medium text-muted-foreground transition hover:border-accent hover:text-accent"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
          View site
        </a>
      </div>
    </Card>
  );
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
      {/* Share card — prominent at the top */}
      <div className="mb-6">
        <ShareCard slug={slug} />
      </div>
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
