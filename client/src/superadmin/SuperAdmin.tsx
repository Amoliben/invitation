import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { tokenStore, ApiError } from "../lib/api";

// ── API ──────────────────────────────────────────────────────────────────────

async function superFetch<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const r = await fetch(`/api/super${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${tokenStore.get() ?? ""}`,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new ApiError(r.status, (data as { error?: string }).error ?? "Request failed");
  return data as T;
}

// ── Types ─────────────────────────────────────────────────────────────────────

interface Wedding {
  id: number;
  slug: string;
  status: "active" | "suspended";
  owner_name: string;
  owner_email: string;
  owner_phone: string;
  sub_status: "unpaid" | "paid" | "suspended";
  sub_paid_at: string | null;
  created_at: string;
  rsvp_count: number;
}

interface Stats {
  total_weddings: number;
  paid_weddings: number;
  unpaid_weddings: number;
  suspended_weddings: number;
  total_rsvps: number;
  total_payments: number;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

const fmt = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

function Badge({ tone, children }: { tone: "green" | "yellow" | "red" | "gray"; children: React.ReactNode }) {
  const cls = {
    green: "bg-green-100 text-green-700",
    yellow: "bg-yellow-100 text-yellow-700",
    red: "bg-red-100 text-red-700",
    gray: "bg-gray-100 text-gray-500",
  }[tone];
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${cls}`}>{children}</span>;
}

function subTone(s: string): "green" | "yellow" | "red" {
  if (s === "paid") return "green";
  if (s === "unpaid") return "yellow";
  return "red";
}

// ── Login ─────────────────────────────────────────────────────────────────────

function SuperLogin({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const r = await fetch("/api/default/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error ?? "Login failed");
      tokenStore.set(data.token);
      // Verify it's a super admin
      const me = await superFetch<{ id: number }>("/stats");
      void me;
      onLogin();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-gray-50 px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900">Super Admin</h1>
          <p className="mt-1 text-sm text-gray-500">Wedding Invitations Platform</p>
        </div>
        <form onSubmit={submit} className="space-y-4 rounded-2xl border bg-white p-7 shadow-sm">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
              className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required
              className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <button type="submit" disabled={busy}
            className="w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:opacity-50">
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
    </main>
  );
}

// ── Dashboard ─────────────────────────────────────────────────────────────────

function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [weddings, setWeddings] = useState<Wedding[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "paid" | "unpaid" | "suspended">("all");
  const [busy, setBusy] = useState<number | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      superFetch<Stats>("/stats"),
      superFetch<Wedding[]>("/weddings"),
    ]).then(([s, w]) => { setStats(s); setWeddings(w); }).finally(() => setLoading(false));
  }, []);

  async function patch(id: number, body: object) {
    setBusy(id);
    try {
      const updated = await superFetch<Wedding>(`/weddings/${id}`, "PATCH", body);
      setWeddings(w => w.map(x => x.id === id ? { ...x, ...updated } : x));
      if (stats) {
        setStats(await superFetch<Stats>("/stats"));
      }
    } catch (e) {
      alert(e instanceof Error ? e.message : "Error");
    } finally {
      setBusy(null);
    }
  }

  async function remove(w: Wedding) {
    if (!confirm(`Delete "${w.slug}" and ALL its data permanently?`)) return;
    setBusy(w.id);
    try {
      await superFetch(`/weddings/${w.id}`, "DELETE");
      setWeddings(list => list.filter(x => x.id !== w.id));
      setStats(await superFetch<Stats>("/stats"));
    } catch (e) {
      alert(e instanceof Error ? e.message : "Error");
    } finally {
      setBusy(null);
    }
  }

  const shown = weddings.filter(w => {
    const matchSearch = !search || w.slug.includes(search.toLowerCase()) ||
      w.owner_name.toLowerCase().includes(search.toLowerCase()) ||
      w.owner_email.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || w.sub_status === filter || (filter === "suspended" && w.status === "suspended");
    return matchSearch && matchFilter;
  });

  return (
    <div className="min-h-dvh bg-gray-50">
      {/* Header */}
      <header className="border-b bg-white px-6 py-4 shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Super Admin</h1>
            <p className="text-sm text-gray-500">Wedding Invitations Platform</p>
          </div>
          <button onClick={() => { tokenStore.set(null); navigate(0); }}
            className="rounded-lg border px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50">
            Sign out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8 space-y-8">

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-6">
            {[
              { label: "Total sites", value: stats.total_weddings },
              { label: "Paid", value: stats.paid_weddings, color: "text-green-600" },
              { label: "Unpaid", value: stats.unpaid_weddings, color: "text-yellow-600" },
              { label: "Suspended", value: stats.suspended_weddings, color: "text-red-600" },
              { label: "Total RSVPs", value: stats.total_rsvps },
              { label: "Payments", value: stats.total_payments, color: "text-indigo-600" },
            ].map(s => (
              <div key={s.label} className="rounded-xl border bg-white p-4 shadow-sm">
                <p className="text-xs font-medium text-gray-500">{s.label}</p>
                <p className={`mt-1 text-3xl font-bold ${s.color ?? "text-gray-900"}`}>{s.value}</p>
              </div>
            ))}
          </div>
        )}

        {/* Filter + search */}
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, email or slug…"
            className="flex-1 rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
          <div className="flex gap-1 rounded-lg border bg-white p-1">
            {(["all", "paid", "unpaid", "suspended"] as const).map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${filter === f ? "bg-indigo-600 text-white" : "text-gray-600 hover:bg-gray-100"}`}>
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
          {loading ? (
            <div className="p-12 text-center text-sm text-gray-400">Loading…</div>
          ) : shown.length === 0 ? (
            <div className="p-12 text-center text-sm text-gray-400">No weddings found.</div>
          ) : (
            <table className="w-full text-sm">
              <thead className="border-b bg-gray-50">
                <tr>
                  {["Couple / slug", "Owner", "Payment", "Site", "RSVPs", "Created", "Actions"].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {shown.map(w => (
                  <tr key={w.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{w.owner_name || "—"}</p>
                      <a href={`/${w.slug}`} target="_blank" rel="noreferrer"
                        className="text-xs text-indigo-500 hover:underline">
                        /{w.slug}
                      </a>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-gray-700">{w.owner_email}</p>
                      <p className="text-xs text-gray-400">{w.owner_phone}</p>
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={subTone(w.sub_status)}>{w.sub_status}</Badge>
                      {w.sub_paid_at && <p className="mt-0.5 text-xs text-gray-400">{fmt(w.sub_paid_at)}</p>}
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={w.status === "active" ? "green" : "red"}>{w.status}</Badge>
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-900">{w.rsvp_count}</td>
                    <td className="px-4 py-3 text-xs text-gray-400">{fmt(w.created_at)}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        {/* Toggle site status */}
                        <button
                          disabled={busy === w.id}
                          onClick={() => patch(w.id, { status: w.status === "active" ? "suspended" : "active" })}
                          className={`rounded-md px-2.5 py-1 text-xs font-medium transition
                            ${w.status === "active" ? "bg-red-50 text-red-600 hover:bg-red-100" : "bg-green-50 text-green-600 hover:bg-green-100"}`}>
                          {w.status === "active" ? "Suspend" : "Activate"}
                        </button>
                        {/* Mark paid/unpaid */}
                        {w.sub_status !== "paid" && (
                          <button
                            disabled={busy === w.id}
                            onClick={() => patch(w.id, { sub_status: "paid" })}
                            className="rounded-md bg-green-50 px-2.5 py-1 text-xs font-medium text-green-600 hover:bg-green-100">
                            Mark paid
                          </button>
                        )}
                        {w.sub_status === "paid" && (
                          <button
                            disabled={busy === w.id}
                            onClick={() => patch(w.id, { sub_status: "unpaid" })}
                            className="rounded-md bg-yellow-50 px-2.5 py-1 text-xs font-medium text-yellow-600 hover:bg-yellow-100">
                            Revoke
                          </button>
                        )}
                        {/* View admin */}
                        <a href={`/${w.slug}/admin`} target="_blank" rel="noreferrer"
                          className="rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-600 hover:bg-indigo-100">
                          Admin ↗
                        </a>
                        {/* Delete */}
                        <button
                          disabled={busy === w.id}
                          onClick={() => remove(w)}
                          className="rounded-md bg-red-50 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-100">
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

      </main>
    </div>
  );
}

// ── Root ──────────────────────────────────────────────────────────────────────

export default function SuperAdmin() {
  const [authed, setAuthed] = useState(() => {
    // Quick check: try to see if we have a token
    return !!tokenStore.get();
  });

  if (!authed) return <SuperLogin onLogin={() => setAuthed(true)} />;

  return (
    <Routes>
      <Route index element={<Dashboard />} />
      <Route path="*" element={<Navigate to="/super" replace />} />
    </Routes>
  );
}
