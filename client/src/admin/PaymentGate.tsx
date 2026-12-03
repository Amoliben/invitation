import { useState } from "react";
import { useAuth } from "./auth";

async function initPay(slug: string, token: string): Promise<{ checkoutUrl: string }> {
  const r = await fetch(`/api/${slug}/pay/init`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({}),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error ?? "Could not initiate payment.");
  return data;
}

export function PaymentGate({ slug, token }: { slug: string; token: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { logout } = useAuth();

  async function pay() {
    setBusy(true);
    setError("");
    try {
      const r = await initPay(slug, token);
      window.location.href = r.checkoutUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment failed.");
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-background px-4 font-sans">
      <div className="w-full max-w-sm text-center space-y-6">

        <div>
          <span className="font-display text-5xl text-accent">💳</span>
          <h1 className="mt-3 font-display text-3xl text-primary">Activate your site</h1>
          <p className="mt-2 text-sm text-primary/50">
            Complete the one-time payment to unlock your wedding invitation site.
          </p>
        </div>

        <div className="rounded-2xl border border-accent/30 bg-accent/5 p-6 space-y-3 text-left">
          <div className="flex items-center justify-between text-sm">
            <span className="text-primary/60">Wedding invitation site</span>
            <span className="font-semibold">10,000 ETB</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-primary/60">Lifetime access</span>
            <span className="text-accent">✓ Included</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-primary/60">All sections & features</span>
            <span className="text-accent">✓ Included</span>
          </div>
          <div className="border-t border-accent/20 pt-3 flex items-center justify-between font-semibold">
            <span>Total</span>
            <span className="font-display text-xl">10,000 ETB</span>
          </div>
        </div>

        <div className="rounded-xl border border-primary/10 bg-primary/5 p-4 text-left space-y-1 text-sm text-primary/60">
          <p>Your link: <span className="text-accent font-medium">invite.jiruutech.com/{slug}</span></p>
        </div>

        {error && <p className="text-sm text-red-400">{error}</p>}

        <button
          onClick={pay}
          disabled={busy}
          className="w-full rounded-full bg-accent py-4 text-sm font-semibold text-background transition hover:opacity-90 disabled:opacity-30"
        >
          {busy ? "Redirecting to Chapa…" : "Pay 10,000 ETB with Chapa →"}
        </button>

        <button onClick={logout} className="text-xs text-primary/30 hover:text-primary/60 transition">
          Sign out
        </button>

        <p className="text-xs text-primary/30">
          Secure payment powered by Chapa.
        </p>
      </div>
    </main>
  );
}
