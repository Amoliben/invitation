import { useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { tokenStore } from "../lib/api";

async function loginApi(email: string, password: string): Promise<{ token: string; redirect: string; subscriptionRequired: boolean }> {
  const r = await fetch("/api/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error ?? "Login failed.");
  return data;
}

export default function LoginPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const r = await loginApi(email, password);
      tokenStore.set(r.token);

      // If we came from a specific slug page, go back there
      const from = params.get("from");
      if (from && r.redirect.includes(from)) {
        navigate(r.redirect, { replace: true });
      } else {
        navigate(r.redirect, { replace: true });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-dvh bg-background text-primary font-body flex flex-col items-center justify-center px-4">

      {/* Back to home */}
      <a href="/" className="mb-10 font-display text-xl text-primary/40 hover:text-primary transition">
        Wedding Invitations
      </a>

      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <span className="font-display text-5xl text-accent">&amp;</span>
          <h1 className="mt-3 font-display text-3xl text-primary">Sign in</h1>
          <p className="mt-2 text-sm text-primary/50">Access your wedding admin panel</p>
        </div>

        <form onSubmit={submit} className="space-y-5 rounded-3xl border border-accent/20 bg-accent/5 p-8">
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-widest text-primary/50">
              Email address
            </label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              autoComplete="username"
              placeholder="you@example.com"
              className="w-full rounded-2xl border border-accent/30 bg-background px-4 py-3 text-sm text-primary outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20 placeholder:text-primary/30"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-widest text-primary/50">
              Password
            </label>
            <div className="relative">
              <input
                type={show ? "text" : "password"}
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                placeholder="••••••••"
                className="w-full rounded-2xl border border-accent/30 bg-background px-4 py-3 pr-11 text-sm text-primary outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20 placeholder:text-primary/30"
              />
              <button
                type="button"
                onClick={() => setShow(s => !s)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-primary/35 transition hover:text-primary/70"
                tabIndex={-1}
                aria-label={show ? "Hide password" : "Show password"}
              >
                {show ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                    <line x1="1" y1="1" x2="23" y2="23"/>
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                    <circle cx="12" cy="12" r="3"/>
                  </svg>
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-400">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-full bg-accent py-3.5 text-sm font-semibold text-background transition hover:opacity-90 disabled:opacity-30"
          >
            {busy ? "Signing in…" : "Sign in →"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-primary/40">
          Don't have an account?{" "}
          <a href="/" className="text-accent hover:underline">Create your invitation</a>
        </p>
      </div>
    </div>
  );
}
