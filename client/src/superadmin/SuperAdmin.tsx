import { useEffect, useState } from "react";
import { Navigate, NavLink, Route, Routes, useNavigate } from "react-router-dom";
import { LayoutDashboard, Users, LogOut, ChevronRight, Moon, Sun, Menu, X, ExternalLink, Shield } from "lucide-react";
import { tokenStore, ApiError } from "../lib/api";
import { cx } from "../lib/hooks";
import { usePrefs } from "../lib/prefs";

// ── API ──────────────────────────────────────────────────────────────────────

async function superFetch<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const r = await fetch(`/api/super${path}`, {
    method,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${tokenStore.get() ?? ""}` },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new ApiError(r.status, (data as { error?: string }).error ?? "Request failed");
  return data as T;
}

// ── Types ─────────────────────────────────────────────────────────────────────

interface Wedding {
  id: number; slug: string; status: "active" | "suspended";
  owner_name: string; owner_email: string; owner_phone: string;
  sub_status: "unpaid" | "paid" | "suspended";
  sub_paid_at: string | null; created_at: string; rsvp_count: number;
}

interface Stats {
  total_weddings: number; paid_weddings: number; unpaid_weddings: number;
  suspended_weddings: number; total_rsvps: number; total_payments: number;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

const fmt = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

function StatusBadge({ value, type }: { value: string; type: "sub" | "site" }) {
  const color = type === "sub"
    ? value === "paid" ? "bg-green-100 text-green-700" : value === "unpaid" ? "bg-yellow-100 text-yellow-700" : "bg-red-100 text-red-700"
    : value === "active" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700";
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${color}`}>{value}</span>;
}

// ── Sidebar ───────────────────────────────────────────────────────────────────

const NAV = [
  { path: "", label: "Dashboard", icon: LayoutDashboard, end: true },
  { path: "/weddings", label: "All Weddings", icon: Users },
];

function Sidebar({ onClose }: { onClose?: () => void }) {
  const navigate = useNavigate();
  const { theme, setTheme } = usePrefs();

  function logout() {
    tokenStore.set(null);
    navigate("/login", { replace: true });
  }

  return (
    <aside className="flex h-full w-64 flex-col border-r border-border bg-background">
      <div className="flex items-center justify-between px-5 py-5 border-b border-border">
        <div className="flex items-center gap-2">
          <Shield size={18} className="text-accent" />
          <div>
            <span className="font-display text-lg font-semibold text-primary">Super Admin</span>
            <p className="text-xs text-muted-foreground">Platform management</p>
          </div>
        </div>
        {onClose && (
          <button onClick={onClose} className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary">
            <X size={18} />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV.map(item => (
          <NavLink
            key={item.path}
            to={`/super${item.path}`}
            end={item.end}
            onClick={onClose}
            className={({ isActive }) => cx(
              "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
              isActive ? "bg-accent/10 text-accent" : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            )}
          >
            {({ isActive }) => (
              <>
                <item.icon size={18} className={cx("shrink-0", isActive ? "text-accent" : "text-muted-foreground group-hover:text-foreground")} />
                <span className="flex-1">{item.label}</span>
                {isActive && <ChevronRight size={14} className="text-accent/60" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-border px-3 py-4 space-y-1">
        <a href="/" target="_blank" rel="noreferrer"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition hover:bg-secondary hover:text-foreground">
          <ExternalLink size={18} className="shrink-0" />
          <span>View landing page</span>
        </a>
        <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition hover:bg-secondary hover:text-foreground">
          {theme === "dark" ? <Sun size={18} className="shrink-0" /> : <Moon size={18} className="shrink-0" />}
          <span>{theme === "dark" ? "Light mode" : "Dark mode"}</span>
        </button>
        <div className="mt-2 rounded-xl bg-secondary/50 px-3 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent/20 text-sm font-semibold text-accent">S</div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-foreground">Super Admin</p>
              <p className="text-xs text-muted-foreground">Full access</p>
            </div>
            <button onClick={logout} className="rounded-lg p-1.5 text-muted-foreground hover:bg-background hover:text-destructive transition" aria-label="Sign out">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}

// ── Stats cards ───────────────────────────────────────────────────────────────

function StatCard({ label, value, color }: { label: string; value: number; color?: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{label}</p>
      <p className={`mt-2 text-4xl font-bold tabular-nums ${color ?? "text-foreground"}`}>{value}</p>
    </div>
  );
}

// ── Dashboard page ────────────────────────────────────────────────────────────

function DashboardPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<Stats | null>(null);
  const [recent, setRecent] = useState<Wedding[]>([]);

  useEffect(() => {
    superFetch<Stats>("/stats").then(setStats);
    superFetch<Wedding[]>("/weddings").then(w => setRecent(w.slice(0, 5)));
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Platform overview</p>
      </div>

      {stats && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-6">
          <StatCard label="Total sites" value={stats.total_weddings} />
          <StatCard label="Paid" value={stats.paid_weddings} color="text-green-600" />
          <StatCard label="Unpaid" value={stats.unpaid_weddings} color="text-yellow-600" />
          <StatCard label="Suspended" value={stats.suspended_weddings} color="text-red-500" />
          <StatCard label="Total RSVPs" value={stats.total_rsvps} />
          <StatCard label="Payments" value={stats.total_payments} color="text-accent" />
        </div>
      )}

      <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h2 className="font-semibold text-foreground">Recent Weddings</h2>
          <button onClick={() => navigate("/super/weddings")} className="text-sm text-accent hover:underline">View all →</button>
        </div>
        {recent.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">No weddings yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-secondary/30">
              <tr>
                {["Couple", "Owner email", "Payment", "RSVPs", "Created"].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {recent.map(w => (
                <tr key={w.id} className="hover:bg-secondary/20 transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-medium text-foreground">{w.owner_name || "—"}</p>
                    <a href={`/${w.slug}`} target="_blank" rel="noreferrer" className="text-xs text-accent hover:underline">/{w.slug}</a>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{w.owner_email}</td>
                  <td className="px-4 py-3"><StatusBadge value={w.sub_status} type="sub" /></td>
                  <td className="px-4 py-3 font-medium tabular-nums">{w.rsvp_count}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{fmt(w.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

// ── Weddings page ─────────────────────────────────────────────────────────────

function WeddingsPage() {
  const [weddings, setWeddings] = useState<Wedding[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "paid" | "unpaid" | "suspended">("all");
  const [busy, setBusy] = useState<number | null>(null);

  useEffect(() => {
    superFetch<Wedding[]>("/weddings").then(setWeddings).finally(() => setLoading(false));
  }, []);

  async function patch(id: number, body: object) {
    setBusy(id);
    try {
      const updated = await superFetch<Wedding>(`/weddings/${id}`, "PATCH", body);
      setWeddings(list => list.map(x => x.id === id ? { ...x, ...updated } : x));
    } catch (e) { alert(e instanceof Error ? e.message : "Error"); }
    finally { setBusy(null); }
  }

  async function remove(w: Wedding) {
    if (!confirm(`Delete "${w.slug}" and ALL its data permanently?`)) return;
    setBusy(w.id);
    try {
      await superFetch(`/weddings/${w.id}`, "DELETE");
      setWeddings(list => list.filter(x => x.id !== w.id));
    } catch (e) { alert(e instanceof Error ? e.message : "Error"); }
    finally { setBusy(null); }
  }

  const shown = weddings.filter(w => {
    const q = search.toLowerCase();
    const matchSearch = !q || w.slug.includes(q) || w.owner_name.toLowerCase().includes(q) || w.owner_email.toLowerCase().includes(q);
    const matchFilter = filter === "all" || w.sub_status === filter || (filter === "suspended" && w.status === "suspended");
    return matchSearch && matchFilter;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">All Weddings</h1>
        <p className="text-sm text-muted-foreground mt-1">{weddings.length} total</p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search by name, email or slug…"
          className="flex-1 rounded-xl border border-border bg-card px-4 py-2.5 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20" />
        <div className="flex gap-1 rounded-xl border border-border bg-card p-1">
          {(["all", "paid", "unpaid", "suspended"] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={cx("rounded-lg px-3 py-1.5 text-xs font-medium transition",
                filter === f ? "bg-accent text-background shadow-sm" : "text-muted-foreground hover:bg-secondary")}>
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
        {loading ? (
          <p className="p-12 text-center text-sm text-muted-foreground">Loading…</p>
        ) : shown.length === 0 ? (
          <p className="p-12 text-center text-sm text-muted-foreground">No weddings found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border bg-secondary/30">
                <tr>
                  {["Couple / slug", "Owner", "Payment", "Site", "RSVPs", "Created", "Actions"].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {shown.map(w => (
                  <tr key={w.id} className="hover:bg-secondary/20 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium text-foreground">{w.owner_name || "—"}</p>
                      <a href={`/${w.slug}`} target="_blank" rel="noreferrer" className="text-xs text-accent hover:underline">/{w.slug}</a>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-foreground text-xs">{w.owner_email}</p>
                      <p className="text-xs text-muted-foreground">{w.owner_phone}</p>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge value={w.sub_status} type="sub" />
                      {w.sub_paid_at && <p className="mt-0.5 text-xs text-muted-foreground">{fmt(w.sub_paid_at)}</p>}
                    </td>
                    <td className="px-4 py-3"><StatusBadge value={w.status} type="site" /></td>
                    <td className="px-4 py-3 font-medium tabular-nums text-foreground">{w.rsvp_count}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">{fmt(w.created_at)}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        <button disabled={busy === w.id} onClick={() => patch(w.id, { status: w.status === "active" ? "suspended" : "active" })}
                          className={cx("rounded-lg px-2.5 py-1 text-xs font-medium transition",
                            w.status === "active" ? "bg-red-50 text-red-600 hover:bg-red-100" : "bg-green-50 text-green-600 hover:bg-green-100")}>
                          {w.status === "active" ? "Suspend" : "Activate"}
                        </button>
                        {w.sub_status !== "paid" && (
                          <button disabled={busy === w.id} onClick={() => patch(w.id, { sub_status: "paid" })}
                            className="rounded-lg bg-green-50 px-2.5 py-1 text-xs font-medium text-green-600 hover:bg-green-100">
                            Mark paid
                          </button>
                        )}
                        {w.sub_status === "paid" && (
                          <button disabled={busy === w.id} onClick={() => patch(w.id, { sub_status: "unpaid" })}
                            className="rounded-lg bg-yellow-50 px-2.5 py-1 text-xs font-medium text-yellow-600 hover:bg-yellow-100">
                            Revoke
                          </button>
                        )}
                        <a href={`/${w.slug}/admin`} target="_blank" rel="noreferrer"
                          className="rounded-lg bg-secondary px-2.5 py-1 text-xs font-medium text-foreground hover:bg-border transition">
                          Admin ↗
                        </a>
                        <button disabled={busy === w.id} onClick={() => remove(w)}
                          className="rounded-lg bg-red-50 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-100">
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Shell ─────────────────────────────────────────────────────────────────────

function Shell() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (!tokenStore.get()) { navigate("/login", { replace: true }); return; }
    superFetch<Stats>("/stats")
      .then(() => setChecked(true))
      .catch((e) => {
        if (e instanceof ApiError && (e.status === 401 || e.status === 403)) {
          tokenStore.set(null);
          navigate("/login", { replace: true });
        } else {
          setChecked(true);
        }
      });
  }, [navigate]);

  if (!checked) return null;

  return (
    <div className="flex h-dvh bg-secondary/20 font-sans text-foreground overflow-hidden">
      {/* Desktop sidebar */}
      <div className="hidden lg:flex lg:shrink-0">
        <Sidebar />
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
          <div className="relative flex h-full">
            <Sidebar onClose={() => setSidebarOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        {/* Mobile top bar */}
        <header className="flex items-center gap-3 border-b border-border bg-background/98 px-4 py-3 lg:hidden backdrop-blur">
          <button onClick={() => setSidebarOpen(true)} className="rounded-lg p-2 text-muted-foreground hover:bg-secondary">
            <Menu size={20} />
          </button>
          <Shield size={16} className="text-accent" />
          <span className="font-semibold text-foreground">Super Admin</span>
        </header>

        <main className="flex-1 overflow-y-auto px-4 py-6 lg:px-8 lg:py-8">
          <Routes>
            <Route index element={<DashboardPage />} />
            <Route path="weddings" element={<WeddingsPage />} />
            <Route path="*" element={<Navigate to="/super" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

// ── Root ──────────────────────────────────────────────────────────────────────

export default function SuperAdmin() {
  return (
    <Routes>
      <Route path="/*" element={<Shell />} />
    </Routes>
  );
}
