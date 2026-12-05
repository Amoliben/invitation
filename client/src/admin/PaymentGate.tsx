import { useEffect, useState } from "react";
import { useAuth } from "./auth";

async function initPay(slug: string, token: string): Promise<{ checkoutUrl: string }> {
  const r = await fetch(`/api/${slug}/pay/init`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: "{}",
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error ?? "Could not activate.");
  return data;
}

export function PaymentGate({ slug, token }: { slug: string; token: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { logout } = useAuth();

  // Auto-trigger activation on mount
  useEffect(() => {
    activate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function activate() {
    setBusy(true);
    setError("");
    try {
      const r = await initPay(slug, token);
      // Use hard redirect to force a fresh auth context load
      window.location.href = r.checkoutUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Activation failed.");
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-background px-4 font-sans">
      <div className="w-full max-w-sm text-center space-y-6">

        <div>
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-accent/10 text-3xl animate-pulse">✦</div>
          <h1 className="font-display text-3xl text-primary">Activating your site…</h1>
          <p className="mt-2 text-sm text-primary/50">
            Setting up your wedding invitation site.
          </p>
        </div>

        {/* Show details if auto-activation fails */}
        {error && (
          <>
            <div className="rounded-2xl border border-accent/30 bg-accent/5 p-6 space-y-3 text-left">
              <div className="flex items-center justify-between text-sm">
                <span className="text-primary/60">Wedding invitation site</span>
                <span className="font-semibold">10,000 ETB</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-primary/60">Lifetime access</span>
                <span className="text-accent">✓ Included</span>
              </div>
              <div className="border-t border-accent/20 pt-3 flex items-center justify-between font-semibold">
                <span>Total</span>
                <span className="font-display text-xl">10,000 ETB</span>
              </div>
            </div>

            <div className="rounded-xl border border-primary/10 bg-primary/5 p-4 text-left text-sm text-primary/60">
              <p>Your link: <span className="text-accent font-medium">invite.jiruutech.com/{slug}</span></p>
            </div>

            <p className="text-sm text-red-400">{error}</p>

            <button
              onClick={activate}
              disabled={busy}
              className="w-full rounded-full bg-accent py-4 text-sm font-semibold text-background transition hover:opacity-90 disabled:opacity-30"
            >
              {busy ? "Activating…" : "Retry activation →"}
            </button>

            <button onClick={logout} className="text-xs text-primary/30 hover:text-primary/60 transition">
              Sign out
            </button>
          </>
        )}

        {busy && !error && (
          <p className="text-sm text-primary/40">Please wait…</p>
        )}
      </div>
    </main>
  );
}
