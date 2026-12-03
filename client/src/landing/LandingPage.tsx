import { useEffect, useState } from "react";

// ── API helpers ──────────────────────────────────────────────────────────────

async function checkSlug(groom: string, bride: string): Promise<{ slug: string; available: boolean }> {
  const r = await fetch(`/api/register/check-slug?groom=${encodeURIComponent(groom)}&bride=${encodeURIComponent(bride)}`);
  return r.json();
}

async function register(body: {
  groomName: string; brideName: string;
  email: string; phone: string; password: string;
}): Promise<{ token: string; slug: string; link: string }> {
  const r = await fetch("/api/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error ?? "Registration failed.");
  return data;
}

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

// ── Types ────────────────────────────────────────────────────────────────────

type Step = 1 | 2 | 3 | 4;

interface FormData {
  groomName: string;
  brideName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

// ── Sub-components ───────────────────────────────────────────────────────────

function StepDot({ n, current }: { n: Step; current: Step }) {
  const done = n < current;
  const active = n === current;
  return (
    <div className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold transition-all
      ${done ? "bg-accent text-background" : active ? "border-2 border-accent text-accent" : "border border-primary/20 text-primary/30"}`}>
      {done ? "✓" : n}
    </div>
  );
}

function inputCls(error?: string) {
  return `w-full rounded-2xl border ${error ? "border-red-400" : "border-accent/30"} bg-accent/5 px-4 py-3 text-sm text-primary outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20 placeholder:text-primary/30`;
}

// ── Main Page ────────────────────────────────────────────────────────────────

export default function LandingPage() {
  const [mode, setMode] = useState<"hero" | "register">("hero");
  const [step, setStep] = useState<Step>(1);
  const [form, setForm] = useState<FormData>({ groomName: "", brideName: "", email: "", phone: "", password: "", confirmPassword: "" });
  const [slug, setSlug] = useState("");
  const [slugAvailable, setSlugAvailable] = useState<boolean | null>(null);
  const [errors, setErrors] = useState<Partial<FormData & { submit: string }>>({});
  const [busy, setBusy] = useState(false);
  const [token, setToken] = useState("");
  const [copied, setCopied] = useState(false);

  // Auto-check slug as names are typed
  useEffect(() => {
    if (!form.groomName || !form.brideName) { setSlug(""); setSlugAvailable(null); return; }
    const id = window.setTimeout(async () => {
      const r = await checkSlug(form.groomName, form.brideName).catch(() => ({ slug: "", available: false }));
      setSlug(r.slug);
      setSlugAvailable(r.available);
    }, 400);
    return () => window.clearTimeout(id);
  }, [form.groomName, form.brideName]);

  const set = (k: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: undefined }));
  };

  // ── Step 1: Names ──────────────────────────────────────────────────────────
  function validateStep1() {
    const e: typeof errors = {};
    if (!form.groomName.trim()) e.groomName = "Enter groom's name";
    if (!form.brideName.trim()) e.brideName = "Enter bride's name";
    if (slugAvailable === false) e.submit = "This link is already taken. Try different names.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  // ── Step 2: Account details ───────────────────────────────────────────────
  function validateStep2() {
    const e: typeof errors = {};
    if (!form.email.includes("@")) e.email = "Enter a valid email address";
    if (!form.phone.trim()) e.phone = "Enter your phone number";
    if (form.password.length < 8) e.password = "Password must be at least 8 characters";
    if (form.password !== form.confirmPassword) e.confirmPassword = "Passwords don't match";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function submitRegistration() {
    if (!validateStep2()) return;
    setBusy(true);
    setErrors({});
    try {
      const r = await register({ groomName: form.groomName, brideName: form.brideName, email: form.email, phone: form.phone, password: form.password });
      setToken(r.token);
      localStorage.setItem("admin_token", r.token);
      setStep(3);
    } catch (err) {
      setErrors({ submit: err instanceof Error ? err.message : "Registration failed." });
    } finally {
      setBusy(false);
    }
  }

  async function goToPay() {
    setBusy(true);
    setErrors({});
    try {
      const r = await initPay(slug, token);
      // Could be a full Chapa URL or a relative mock URL
      window.location.href = r.checkoutUrl;
    } catch (err) {
      setErrors({ submit: err instanceof Error ? err.message : "Could not initiate payment." });
    } finally {
      setBusy(false);
    }
  }

  function copyLink() {
    const url = `${window.location.origin}/${slug}`;
    navigator.clipboard?.writeText(url).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); });
  }

  const link = `${typeof window !== "undefined" ? window.location.origin : ""}/${slug}`;

  // ── Render ─────────────────────────────────────────────────────────────────
  if (mode === "hero") return <HeroPage onStart={() => setMode("register")} />;

  return (
    <div className="min-h-dvh bg-background text-primary font-body flex flex-col items-center justify-center px-4 py-16">

      {/* Header */}
      <button onClick={() => setMode("hero")} className="mb-10 font-display text-2xl text-primary/50 hover:text-primary transition">
        ← Wedding Invitations
      </button>

      {/* Step indicators */}
      <div className="mb-10 flex items-center gap-3">
        {([1, 2, 3, 4] as Step[]).map((n, i) => (
          <div key={n} className="flex items-center gap-3">
            <StepDot n={n} current={step} />
            {i < 3 && <div className={`h-px w-8 ${step > n ? "bg-accent" : "bg-primary/10"}`} />}
          </div>
        ))}
      </div>

      <div className="w-full max-w-md">

        {/* ── Step 1: Names ──────────────────────────────────────────────── */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="text-center">
              <h1 className="font-display text-3xl">Your names</h1>
              <p className="mt-2 text-sm text-primary/50">We'll create your unique invitation link from your names.</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-widest text-primary/50">Groom's name</label>
                <input value={form.groomName} onChange={set("groomName")} className={inputCls(errors.groomName)} placeholder="e.g. Abel" />
                {errors.groomName && <p className="mt-1 text-xs text-red-400">{errors.groomName}</p>}
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-widest text-primary/50">Bride's name</label>
                <input value={form.brideName} onChange={set("brideName")} className={inputCls(errors.brideName)} placeholder="e.g. Sara" />
                {errors.brideName && <p className="mt-1 text-xs text-red-400">{errors.brideName}</p>}
              </div>
            </div>

            {/* Slug preview */}
            {slug && (
              <div className={`rounded-2xl border p-4 text-sm transition-all ${slugAvailable ? "border-accent/40 bg-accent/5" : "border-red-400/40 bg-red-400/5"}`}>
                <p className="text-xs uppercase tracking-widest text-primary/40 mb-1">Your invitation link</p>
                <p className="font-display text-lg break-all">
                  <span className="text-primary/40">invite.jiruutech.com/</span>
                  <span className={slugAvailable ? "text-accent" : "text-red-400"}>{slug}</span>
                </p>
                <p className={`mt-2 text-xs ${slugAvailable ? "text-accent" : "text-red-400"}`}>
                  {slugAvailable ? "✓ Available" : "✗ Already taken — try different names"}
                </p>
              </div>
            )}

            {errors.submit && <p className="text-sm text-red-400">{errors.submit}</p>}

            <button
              onClick={() => validateStep1() && setStep(2)}
              disabled={!slug || slugAvailable === false}
              className="w-full rounded-full bg-accent py-3.5 text-sm font-semibold text-background transition hover:opacity-90 disabled:opacity-30"
            >
              Continue →
            </button>
          </div>
        )}

        {/* ── Step 2: Account details ─────────────────────────────────────── */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="text-center">
              <h1 className="font-display text-3xl">Create your account</h1>
              <p className="mt-2 text-sm text-primary/50">You'll use these to log in and manage your site.</p>
            </div>

            <div className="space-y-4">
              {[
                { k: "email" as const, label: "Email address", type: "email", placeholder: "you@example.com" },
                { k: "phone" as const, label: "Phone number", type: "tel", placeholder: "+251 9XX XXX XXX" },
                { k: "password" as const, label: "Password", type: "password", placeholder: "At least 8 characters" },
                { k: "confirmPassword" as const, label: "Confirm password", type: "password", placeholder: "Repeat password" },
              ].map(({ k, label, type, placeholder }) => (
                <div key={k}>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-widest text-primary/50">{label}</label>
                  <input type={type} value={form[k]} onChange={set(k)} className={inputCls(errors[k])} placeholder={placeholder} />
                  {errors[k] && <p className="mt-1 text-xs text-red-400">{errors[k]}</p>}
                </div>
              ))}
            </div>

            {errors.submit && <p className="text-sm text-red-400">{errors.submit}</p>}

            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="flex-1 rounded-full border border-accent/30 py-3.5 text-sm text-primary/60 transition hover:border-accent">
                ← Back
              </button>
              <button onClick={submitRegistration} disabled={busy} className="flex-[2] rounded-full bg-accent py-3.5 text-sm font-semibold text-background transition hover:opacity-90 disabled:opacity-30">
                {busy ? "Creating…" : "Create account →"}
              </button>
            </div>
          </div>
        )}

        {/* ── Step 3: Your link ───────────────────────────────────────────── */}
        {step === 3 && (
          <div className="space-y-6 text-center">
            <div>
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-accent/10 text-3xl text-accent">✦</div>
              <h1 className="font-display text-3xl">Your link is ready!</h1>
              <p className="mt-2 text-sm text-primary/50">Share this link with your guests after you complete setup.</p>
            </div>

            <div className="rounded-2xl border border-accent/30 bg-accent/5 p-5">
              <p className="text-xs uppercase tracking-widest text-primary/40 mb-2">Your invitation link</p>
              <p className="font-display text-xl break-all text-accent">{link}</p>
              <button
                onClick={copyLink}
                className="mt-3 rounded-full border border-accent/40 px-5 py-2 text-xs font-medium text-primary transition hover:bg-accent/10"
              >
                {copied ? "✓ Copied!" : "Copy link"}
              </button>
            </div>

            <div className="rounded-2xl border border-primary/10 bg-primary/5 p-5 text-left space-y-2 text-sm text-primary/60">
              <p className="font-semibold text-primary">What's next:</p>
              <p>✓ Pay the one-time subscription (10,000 ETB)</p>
              <p>✓ Customise your wedding site from the admin panel</p>
              <p>✓ Share the link with all your guests</p>
            </div>

            {errors.submit && <p className="text-sm text-red-400">{errors.submit}</p>}

            <button
              onClick={() => setStep(4)}
              className="w-full rounded-full bg-accent py-3.5 text-sm font-semibold text-background transition hover:opacity-90"
            >
              Continue to payment →
            </button>
          </div>
        )}

        {/* ── Step 4: Payment ─────────────────────────────────────────────── */}
        {step === 4 && (
          <div className="space-y-6 text-center">
            <div>
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-accent/10 text-3xl">💳</div>
              <h1 className="font-display text-3xl">Complete payment</h1>
              <p className="mt-2 text-sm text-primary/50">One-time lifetime access to your wedding invitation site.</p>
            </div>

            <div className="rounded-2xl border border-accent/30 bg-accent/5 p-6 space-y-3">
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
                <span className="text-xl font-display">10,000 ETB</span>
              </div>
            </div>

            {errors.submit && <p className="text-sm text-red-400">{errors.submit}</p>}

            <button
              onClick={goToPay}
              disabled={busy}
              className="w-full rounded-full bg-accent py-4 text-sm font-semibold text-background transition hover:opacity-90 disabled:opacity-30"
            >
              {busy ? "Redirecting…" : "Pay with Chapa →"}
            </button>

            <p className="text-xs text-primary/30">
              Secure payment powered by Chapa. After payment you'll be taken to your admin panel.
            </p>
          </div>
        )}

      </div>
    </div>
  );
}

// ── Hero (marketing) page ────────────────────────────────────────────────────

function HeroPage({ onStart }: { onStart: () => void }) {
  const features = [
    { icon: "✦", title: "Beautiful Design", desc: "Elegant Champagne Editorial theme crafted for weddings." },
    { icon: "✉", title: "Digital Invitations", desc: "Animated envelope reveal that sets the perfect mood." },
    { icon: "✓", title: "RSVP Management", desc: "Collect RSVPs, track attendance, export as CSV." },
    { icon: "◎", title: "Photo Gallery", desc: "Share your story and let guests upload memories." },
    { icon: "♪", title: "Background Music", desc: "Set the mood with your song playing softly." },
    { icon: "⌖", title: "Three Languages", desc: "English, Amharic and Afaan Oromoo — every guest welcome." },
  ];

  return (
    <div className="min-h-dvh bg-background text-primary font-body">
      <header className="sticky top-0 z-50 border-b border-accent/20 bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <span className="font-display text-xl tracking-wide">Wedding Invitations</span>
          <button onClick={onStart} className="rounded-full border border-accent px-5 py-2 text-sm text-accent transition hover:bg-accent hover:text-background">
            Get started
          </button>
        </div>
      </header>

      <section className="mx-auto max-w-3xl px-6 py-24 text-center">
        <p className="mb-4 font-display text-sm uppercase tracking-[0.3em] text-accent">Your love story deserves a beautiful home</p>
        <h1 className="mb-6 font-display text-5xl leading-tight md:text-6xl">
          Create your wedding <br />
          <em className="not-italic text-accent">invitation site</em>
        </h1>
        <p className="mx-auto mb-10 max-w-xl text-lg text-primary/70">
          A stunning, full-featured wedding website with RSVP, photo gallery, love story, schedule and more. Ready in minutes.
        </p>
        <button onClick={onStart} className="inline-block rounded-full bg-accent px-8 py-3.5 font-body text-sm font-medium text-background transition hover:opacity-90">
          Create your invitation →
        </button>
      </section>

      <section className="border-y border-accent/20 bg-accent/5 py-6">
        <div className="mx-auto max-w-5xl overflow-hidden px-6">
          <div className="flex gap-6 overflow-x-auto pb-2">
            {["Envelope", "Hero", "Love Story", "Gallery", "RSVP", "Schedule", "Countdown", "Wishes"].map((s) => (
              <span key={s} className="shrink-0 rounded-full border border-accent/30 px-4 py-1.5 text-xs text-accent/80">{s}</span>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-20">
        <h2 className="mb-12 text-center font-display text-3xl">Everything you need</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="rounded-2xl border border-accent/20 bg-accent/5 p-6">
              <span className="mb-3 block font-display text-2xl text-accent">{f.icon}</span>
              <h3 className="mb-2 font-display text-lg">{f.title}</h3>
              <p className="text-sm text-primary/60">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-accent/20 bg-accent/5 py-20">
        <div className="mx-auto max-w-2xl px-6 text-center">
          <h2 className="mb-4 font-display text-4xl">One-time, 10,000 ETB</h2>
          <p className="mb-8 text-primary/60">Lifetime access. No monthly fees. Everything included.</p>
          <button onClick={onStart} className="rounded-full bg-accent px-8 py-3.5 text-sm font-medium text-background transition hover:opacity-90">
            Create your invitation →
          </button>
        </div>
      </section>

      <footer className="border-t border-accent/20 py-8 text-center text-xs text-primary/40">
        <p>Wedding Invitations by <a href="https://jiruutech.com" className="text-accent hover:underline">JiruuTech</a></p>
      </footer>
    </div>
  );
}
