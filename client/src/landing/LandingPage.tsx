import { useState } from "react";

const features = [
  {
    icon: "✦",
    title: "Beautiful Design",
    desc: "Elegant Champagne Editorial theme crafted for weddings. Every section looks stunning on any device.",
  },
  {
    icon: "✉",
    title: "Digital Invitations",
    desc: "An animated envelope reveal that sets the perfect mood before guests see your invitation.",
  },
  {
    icon: "✓",
    title: "RSVP Management",
    desc: "Collect RSVPs, track attendance, manage wishes and export everything as a CSV.",
  },
  {
    icon: "◎",
    title: "Photo Gallery",
    desc: "Share your love story, pre-wedding photos, and let guests upload their own memories.",
  },
  {
    icon: "♪",
    title: "Background Music",
    desc: "Set the mood with your song playing softly in the background as guests browse.",
  },
  {
    icon: "⌖",
    title: "Three Languages",
    desc: "Your invitation in English, Amharic and Afaan Oromoo — every guest feels welcome.",
  },
];

const steps = [
  { n: "01", title: "Choose your slug", desc: "Pick a short name for your URL — like invite.jiruutech.com/abel-and-sara" },
  { n: "02", title: "Customise your site", desc: "Fill in your names, date, story, photos, schedule and more from your admin panel." },
  { n: "03", title: "Share with guests", desc: "Send the link via WhatsApp, Telegram or email. Guests RSVP and you see it instantly." },
];

export default function LandingPage() {
  const [slug, setSlug] = useState("");

  const handleGetStarted = () => {
    const clean = slug.trim().toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    if (clean.length >= 3) {
      window.location.href = `/${clean}/admin`;
    }
  };

  return (
    <div className="min-h-dvh bg-background text-primary font-body">

      {/* ── Nav ── */}
      <header className="sticky top-0 z-50 border-b border-accent/20 bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <span className="font-display text-xl tracking-wide">Wedding Invitations</span>
          <a
            href="#start"
            className="rounded-full border border-accent px-5 py-2 text-sm text-accent transition hover:bg-accent hover:text-background"
          >
            Get started
          </a>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="mx-auto max-w-3xl px-6 py-24 text-center">
        <p className="mb-4 font-display text-sm uppercase tracking-[0.3em] text-accent">Your love story deserves a beautiful home</p>
        <h1 className="mb-6 font-display text-5xl leading-tight md:text-6xl">
          Create your wedding <br />
          <em className="not-italic text-accent">invitation site</em>
        </h1>
        <p className="mx-auto mb-10 max-w-xl text-lg text-primary/70">
          A stunning, full-featured wedding website with RSVP, photo gallery, love story, schedule and more.
          Ready in minutes. Shared in seconds.
        </p>
        <a
          href="#start"
          className="inline-block rounded-full bg-accent px-8 py-3.5 font-body text-sm font-medium text-background transition hover:opacity-90"
        >
          Create your invitation →
        </a>
      </section>

      {/* ── Demo preview strip ── */}
      <section className="border-y border-accent/20 bg-accent/5 py-6">
        <div className="mx-auto max-w-5xl overflow-hidden px-6">
          <div className="flex gap-6 overflow-x-auto pb-2">
            {["Envelope", "Hero", "Love Story", "Gallery", "RSVP", "Schedule", "Countdown", "Wishes"].map((s) => (
              <span key={s} className="shrink-0 rounded-full border border-accent/30 px-4 py-1.5 text-xs text-accent/80">
                {s}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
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

      {/* ── How it works ── */}
      <section className="border-y border-accent/20 bg-accent/5 py-20">
        <div className="mx-auto max-w-4xl px-6">
          <h2 className="mb-12 text-center font-display text-3xl">How it works</h2>
          <div className="grid gap-8 md:grid-cols-3">
            {steps.map((s) => (
              <div key={s.n} className="text-center">
                <span className="mb-4 block font-display text-4xl text-accent/40">{s.n}</span>
                <h3 className="mb-2 font-display text-xl">{s.title}</h3>
                <p className="text-sm text-primary/60">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Get started ── */}
      <section id="start" className="mx-auto max-w-2xl px-6 py-24 text-center">
        <h2 className="mb-4 font-display text-4xl">Start your invitation</h2>
        <p className="mb-8 text-primary/60">
          Choose a short name for your URL. You can change your site content anytime from the admin panel.
        </p>
        <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <div className="flex items-center rounded-full border border-accent/40 bg-accent/5 px-4 py-3 text-sm">
            <span className="mr-1 text-primary/40">invite.jiruutech.com/</span>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleGetStarted()}
              placeholder="abel-and-sara"
              className="bg-transparent outline-none placeholder:text-primary/30 w-36"
              maxLength={50}
            />
          </div>
          <button
            type="button"
            onClick={handleGetStarted}
            disabled={slug.trim().length < 3}
            className="rounded-full bg-accent px-6 py-3 text-sm font-medium text-background transition hover:opacity-90 disabled:opacity-40"
          >
            Create site →
          </button>
        </div>
        <p className="mt-4 text-xs text-primary/40">
          Use lowercase letters, numbers and hyphens. Minimum 3 characters.
        </p>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-accent/20 py-8 text-center text-xs text-primary/40">
        <p>Wedding Invitations by <a href="https://jiruutech.com" className="text-accent hover:underline">JiruuTech</a></p>
      </footer>

    </div>
  );
}
