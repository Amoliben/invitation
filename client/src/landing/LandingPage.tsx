import { useEffect, useState } from "react";

// ── i18n ──────────────────────────────────────────────────────────────────────

type Lang = "en" | "am" | "om";
const LANG_KEY = "landing_lang";

const T = {
  en: {
    nav_cta: "Create invitation",
    nav_signin: "Sign in",
    hero_eyebrow: "Your love story deserves a beautiful home",
    hero_h1a: "Create your wedding",
    hero_h1b: "invitation site",
    hero_sub: "A stunning full-featured wedding website with RSVP, photo gallery, love story, schedule and more. Ready in minutes.",
    hero_cta: "Get started free",
    hero_signin: "Already have an account?",
    hero_signin_link: "Sign in →",
    features_title: "Everything you need",
    steps_title: "How it works",
    pricing_title: "One-time lifetime access",
    pricing_sub: "No monthly fees. All features. Forever.",
    pricing_cta: "Create your invitation →",
    footer: "Wedding Invitations by",
    feat: [
      { icon: "✦", t: "Beautiful Design", d: "Elegant Champagne Editorial theme crafted for weddings." },
      { icon: "✉", t: "Digital Invitations", d: "Animated envelope reveal that sets the perfect mood." },
      { icon: "✓", t: "RSVP Management", d: "Collect responses, track attendance, export as CSV." },
      { icon: "◎", t: "Photo Gallery", d: "Share your story and let guests upload their memories." },
      { icon: "♪", t: "Background Music", d: "Set the mood with your song playing softly." },
      { icon: "⌖", t: "Three Languages", d: "English, Amharic and Afaan Oromoo — every guest welcome." },
    ],
    steps: [
      { n: "01", t: "Enter your names", d: "We generate your unique link from both names, e.g. invite.jiruutech.com/abel-and-sara" },
      { n: "02", t: "Customise your site", d: "Fill in your date, photos, story and schedule from your admin panel." },
      { n: "03", t: "Share with guests", d: "Send the link via WhatsApp. Guests RSVP and you see it instantly." },
    ],
  },
  am: {
    nav_cta: "ጥሪ ፍጠሩ",
    nav_signin: "ግባ",
    hero_eyebrow: "የእናንተ የፍቅር ታሪክ ቆንጆ መኖሪያ ይገባዋል",
    hero_h1a: "የሠርግ ጥሪዎን",
    hero_h1b: "ድረ-ገጽ ፍጠሩ",
    hero_sub: "ሙሉ ባህሪያት ያለው ቆንጆ የሠርግ ድረ-ገጽ — RSVP፣ ፎቶ ጋለሪ፣ የፍቅር ታሪክ፣ መርሃ ግብር እና ተጨማሪ። በደቂቃዎች ዝግጁ።",
    hero_cta: "ይጀምሩ",
    hero_signin: "መለያ አለዎት?",
    hero_signin_link: "ግባ →",
    features_title: "ሁሉም ያስፈልጉዎ ነገሮች",
    steps_title: "እንዴት ይሰራል",
    pricing_title: "አንድ ጊዜ ክፍያ፣ ዘለዓለም መዳረሻ",
    pricing_sub: "ወርሃዊ ክፍያ የለም። ሁሉም ባህሪያት። ለዘለዓለም።",
    pricing_cta: "ጥሪዎን ፍጠሩ →",
    footer: "Wedding Invitations by",
    feat: [
      { icon: "✦", t: "ቆንጆ ዲዛይን", d: "ለሠርግ የተሰናዳ ኤሌጋንት ቻምፔኒ ዘዬ።" },
      { icon: "✉", t: "ዲጂታል ጥሪ", d: "አኒሜሽን ያለው የፖስታ ሳጥን ግልጽ ማሳያ።" },
      { icon: "✓", t: "RSVP አስተዳደር", d: "RSVP ሰብስቡ፣ ተሳትፎ ይከታተሉ።" },
      { icon: "◎", t: "ፎቶ ጋለሪ", d: "ታሪኮን ያካፍሉ እና እንግዶች ፎቶ እንዲያስቀምጡ ይፍቀዱ።" },
      { icon: "♪", t: "የዳራ ሙዚቃ", d: "እንግዶች ሲጎበኙ ዘፈኖን ያጫወቱ።" },
      { icon: "⌖", t: "ሦስት ቋንቋዎች", d: "ዓማርኛ፣ እንግሊዝኛ እና አፋን ኦሮሞ።" },
    ],
    steps: [
      { n: "01", t: "ስሞቻቸሁን አስገቡ", d: "ሁለቱ ስሞች የልዩ ሊንኩን ይፈጥሩ፣ ለምሳሌ invite.jiruutech.com/abel-and-sara" },
      { n: "02", t: "ድረ-ገጻቸሁን ብጁ ያድርጉ", d: "ቀናት፣ ፎቶዎች፣ ታሪኩ፣ መርሃ ግብር ይሙሉ።" },
      { n: "03", t: "ከእንግዶቻቸሁ ጋር ያካፍሉ", d: "ሊንኩን ላኩ። እንግዶቹ RSVP ሲሞሉ ወዲያው ያዩታሉ።" },
    ],
  },
  om: {
    nav_cta: "Affeerraa uumaa",
    nav_signin: "Seeni",
    hero_eyebrow: "Seenaa jaalallee keessan mana bareedaa argachuu qaba",
    hero_h1a: "Marsariitii affeerraa",
    hero_h1b: "cimmaa keessan uumaa",
    hero_sub: "Marsariitii cimmaa guutuu – RSVP, galarii suuraa, seenaa jaalala, sagantaa fi dabalataas. Daqiiqaadhuma keessatti qophaa'a.",
    hero_cta: "Jalqabsiisi",
    hero_signin: "Herrega qabduu?",
    hero_signin_link: "Seeni →",
    features_title: "Wanti barbaaddan hunda",
    steps_title: "Akkamitti hojjata",
    pricing_title: "Kafaltii yeroo tokko, seenaa yeroo hundaa",
    pricing_sub: "Kafaltii ji'aa hin qabdu. Amaloota hunda. Yeroo hundaa.",
    pricing_cta: "Affeerraa keessan uumaa →",
    footer: "Wedding Invitations by",
    feat: [
      { icon: "✦", t: "Dizaayinii Bareedaa", d: "Dizaayinii cimmaa affeerraa bareedaa." },
      { icon: "✉", t: "Affeerraa Dijitaalaa", d: "Agarsiisa unwrapping animation bareedaa." },
      { icon: "✓", t: "Bulchiinsa RSVP", d: "RSVP sassaabi, hirmaannaa hordofi." },
      { icon: "◎", t: "Galarii Suuraa", d: "Seenaa keessan qoodaa, keessummoonnis suuraas guuruu danda'u." },
      { icon: "♪", t: "Muuziqaa Boqonnaa", d: "Walaloo keessan yeroo keessummoonni ilaalanitti taphisiisi." },
      { icon: "⌖", t: "Afaan Sadii", d: "Afaan Oromoo, Amaariffaa fi Ingliffaa." },
    ],
    steps: [
      { n: "01", t: "Maqaa keessan galchaa", d: "Maqaalee lamaan irraa link addaa uumna, fkn invite.jiruutech.com/abel-and-sara" },
      { n: "02", t: "Marsariitii keessan gulaali", d: "Guyyaa, suuraa, seenaa, sagantaa fi kan biroo guuti." },
      { n: "03", t: "Keessummoota waliin qoodi", d: "Link ergaa. RSVP utumaa hin turiin argu." },
    ],
  },
};

// ── API helpers ───────────────────────────────────────────────────────────────

async function checkSlug(groom: string, bride: string) {
  const r = await fetch(`/api/register/check-slug?groom=${encodeURIComponent(groom)}&bride=${encodeURIComponent(bride)}`);
  return r.json() as Promise<{ slug: string; available: boolean }>;
}

async function register(body: { groomName: string; brideName: string; email: string; phone: string; password: string }) {
  const r = await fetch("/api/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error ?? "Registration failed.");
  return data as { token: string; slug: string };
}

async function activate(slug: string, token: string) {
  const r = await fetch(`/api/${slug}/pay/init`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: "{}" });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error ?? "Activation failed.");
  return data as { checkoutUrl: string };
}

// ── Types ─────────────────────────────────────────────────────────────────────

type Step = 1 | 2 | 3 | 4;
interface FD { groomName: string; brideName: string; email: string; phone: string; password: string; confirmPassword: string; }

// ── Helpers ───────────────────────────────────────────────────────────────────

function cls(...c: (string | false | undefined)[]) { return c.filter(Boolean).join(" "); }

function inputClass(err?: string) {
  return cls(
    "w-full rounded-2xl border px-4 py-3.5 text-sm text-primary outline-none transition-all duration-200",
    "placeholder:text-primary/30 bg-background",
    err ? "border-red-400 focus:ring-2 focus:ring-red-400/20" : "border-accent/30 focus:border-accent focus:ring-2 focus:ring-accent/20"
  );
}

function PasswordInput({ value, onChange, placeholder, error, id }: {
  value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string; error?: string; id?: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        type={show ? "text" : "password"}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={cls(inputClass(error), "pr-11")}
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
      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
    </div>
  );
}

function StepDot({ n, cur }: { n: Step; cur: Step }) {
  const done = n < cur, active = n === cur;
  return (
    <div className={cls(
      "flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold transition-all duration-300",
      done ? "bg-accent text-background shadow-md" : active ? "border-2 border-accent text-accent" : "border border-primary/15 text-primary/25"
    )}>
      {done ? "✓" : n}
    </div>
  );
}

function LangNav({ lang, setLang }: { lang: Lang; setLang: (l: Lang) => void }) {
  return (
    <div className="flex items-center gap-0.5 rounded-full border border-accent/20 bg-accent/5 p-0.5">
      {(["en", "am", "om"] as Lang[]).map(l => (
        <button key={l} onClick={() => setLang(l)}
          className={cls("rounded-full px-2.5 py-1 text-xs font-medium transition-all duration-200",
            lang === l ? "bg-accent text-background shadow-sm" : "text-primary/40 hover:text-primary")}>
          {l === "en" ? "EN" : l === "am" ? "አማ" : "ORM"}
        </button>
      ))}
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────

export default function LandingPage() {
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem(LANG_KEY) as Lang) ?? "en");
  const [mode, setMode] = useState<"hero" | "register">("hero");
  const [step, setStep] = useState<Step>(1);
  const [form, setForm] = useState<FD>({ groomName: "", brideName: "", email: "", phone: "", password: "", confirmPassword: "" });
  const [slug, setSlug] = useState(""); const [slugAvail, setSlugAvail] = useState<boolean | null>(null);
  const [errs, setErrs] = useState<Partial<FD & { submit: string }>>({});
  const [busy, setBusy] = useState(false);
  const [token, setToken] = useState(""); const [copied, setCopied] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const t = T[lang];

  useEffect(() => { localStorage.setItem(LANG_KEY, lang); }, [lang]);
  useEffect(() => {
    if (!form.groomName || !form.brideName) { setSlug(""); setSlugAvail(null); return; }
    const id = setTimeout(async () => {
      const r = await checkSlug(form.groomName, form.brideName).catch(() => ({ slug: "", available: false }));
      setSlug(r.slug); setSlugAvail(r.available);
    }, 400);
    return () => clearTimeout(id);
  }, [form.groomName, form.brideName]);

  const set = (k: keyof FD) => (e: React.ChangeEvent<HTMLInputElement>) => { setForm(f => ({ ...f, [k]: e.target.value })); setErrs(er => ({ ...er, [k]: undefined })); };

  function v1() {
    const e: typeof errs = {};
    if (!form.groomName.trim()) e.groomName = "Required";
    if (!form.brideName.trim()) e.brideName = "Required";
    if (slugAvail === false) e.submit = "This link is taken. Try different names.";
    setErrs(e); return !Object.keys(e).length;
  }
  function v2() {
    const e: typeof errs = {};
    if (!form.email.includes("@")) e.email = "Enter a valid email";
    if (!form.phone.trim()) e.phone = "Enter your phone number";
    if (form.password.length < 8) e.password = "At least 8 characters";
    if (form.password !== form.confirmPassword) e.confirmPassword = "Passwords don't match";
    setErrs(e); return !Object.keys(e).length;
  }

  async function submitReg() {
    if (!v2()) return;
    setBusy(true); setErrs({});
    try {
      const r = await register({ groomName: form.groomName, brideName: form.brideName, email: form.email, phone: form.phone, password: form.password });
      setToken(r.token); localStorage.setItem("admin_token", r.token); setStep(3);
    } catch (err) { setErrs({ submit: err instanceof Error ? err.message : "Failed." }); }
    finally { setBusy(false); }
  }

  async function activateSite() {
    setBusy(true); setErrs({});
    try { const r = await activate(slug, token); window.location.href = r.checkoutUrl; }
    catch (err) { setErrs({ submit: err instanceof Error ? err.message : "Failed." }); setBusy(false); }
  }

  function copyLink() {
    navigator.clipboard?.writeText(`${window.location.origin}/${slug}`)
      .then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); });
  }

  const link = `${typeof window !== "undefined" ? window.location.origin : ""}/${slug}`;

  // ── Shared Navbar ─────────────────────────────────────────────────────────

  const Navbar = ({ onBack }: { onBack?: () => void }) => (
    <header className="sticky top-0 z-50 border-b border-accent/15 bg-background/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-5 py-3.5">
        {/* Logo / Back */}
        {onBack ? (
          <button onClick={onBack} className="flex items-center gap-1.5 font-display text-base text-primary/40 hover:text-primary transition">
            <span className="text-xs">←</span> Wedding Invitations
          </button>
        ) : (
          <span className="font-display text-lg tracking-wide">Wedding Invitations</span>
        )}

        {/* Desktop right side */}
        <div className="hidden items-center gap-3 sm:flex">
          <LangNav lang={lang} setLang={setLang} />
          <a href="/login" className="text-sm text-primary/45 hover:text-primary transition">{t.nav_signin}</a>
          <button onClick={() => setMode("register")}
            className="rounded-full bg-accent px-5 py-2 text-sm font-semibold text-background transition hover:opacity-90">
            {t.nav_cta}
          </button>
        </div>

        {/* Mobile: lang + hamburger */}
        <div className="flex items-center gap-2 sm:hidden">
          <LangNav lang={lang} setLang={setLang} />
          <button onClick={() => setMenuOpen(o => !o)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-accent/20 text-primary/60 transition hover:border-accent/40 hover:text-primary"
            aria-label="Menu">
            {menuOpen ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 6 6 18M6 6l12 12"/></svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M3 12h18M3 6h18M3 18h18"/></svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="border-t border-accent/12 bg-background/98 px-5 py-4 sm:hidden">
          <div className="flex flex-col gap-3">
            <a href="/login" onClick={() => setMenuOpen(false)}
              className="rounded-2xl border border-accent/20 py-3 text-center text-sm font-medium text-primary/60 transition hover:border-accent/40 hover:text-primary">
              {t.nav_signin}
            </a>
            <button onClick={() => { setMenuOpen(false); setMode("register"); }}
              className="rounded-2xl bg-accent py-3 text-sm font-semibold text-background transition hover:opacity-90">
              {t.nav_cta}
            </button>
          </div>
        </div>
      )}
    </header>
  );

  // ── Registration form ─────────────────────────────────────────────────────

  if (mode === "register") return (
    <div className="min-h-dvh bg-background text-primary font-body">
      <Navbar onBack={() => setMode("hero")} />

      <div className="mx-auto flex max-w-md flex-col items-center px-5 py-14">
        {/* Steps */}
        <div className="mb-10 flex items-center gap-2">
          {([1, 2, 3, 4] as Step[]).map((n, i) => (
            <div key={n} className="flex items-center gap-2">
              <StepDot n={n} cur={step} />
              {i < 3 && <div className={cls("h-px w-6 transition-all duration-500", step > n ? "bg-accent" : "bg-primary/10")} />}
            </div>
          ))}
        </div>

        <div className="w-full">
          {/* Step 1 */}
          {step === 1 && (
            <div className="space-y-7">
              <div className="text-center">
                <h1 className="font-display text-3xl">{lang === "am" ? "ስሞቻቸሁ" : lang === "om" ? "Maqaa keessan" : "Your names"}</h1>
                <p className="mt-2 text-sm text-primary/45">{lang === "am" ? "ሁለቱ ስሞች የልዩ ሊንኩን ይፈጥሩ።" : lang === "om" ? "Maqaalee lamaan link addaa uumna." : "We'll create your unique invitation link."}</p>
              </div>
              <div className="space-y-4">
                {[
                  { k: "groomName" as const, label: lang === "am" ? "የሙሽሬው ስም" : lang === "om" ? "Maqaa Mireessaa" : "Groom's name", ph: lang === "am" ? "ለምሳሌ፣ አቤል" : "e.g. Abel" },
                  { k: "brideName" as const, label: lang === "am" ? "የሙሽሪቷ ስም" : lang === "om" ? "Maqaa Citaa" : "Bride's name", ph: lang === "am" ? "ለምሳሌ፣ ሳራ" : "e.g. Sara" },
                ].map(({ k, label, ph }) => (
                  <div key={k}>
                    <label className="mb-1.5 block text-xs font-medium uppercase tracking-widest text-primary/40">{label}</label>
                    <input value={form[k]} onChange={set(k)} placeholder={ph} className={inputClass(errs[k])} />
                    {errs[k] && <p className="mt-1 text-xs text-red-400">{errs[k]}</p>}
                  </div>
                ))}
              </div>
              {/* Slug preview */}
              {slug && (
                <div className={cls("rounded-2xl border p-4 transition-all duration-300", slugAvail ? "border-accent/30 bg-accent/5" : "border-red-400/30 bg-red-400/5")}>
                  <p className="mb-1 text-xs uppercase tracking-widest text-primary/35">
                    {lang === "am" ? "የጥሪ ሊንካቸሁ" : "Your invitation link"}
                  </p>
                  <p className="font-display text-base break-all">
                    <span className="text-primary/30">invite.jiruutech.com/</span>
                    <span className={slugAvail ? "text-accent font-semibold" : "text-red-400"}>{slug}</span>
                  </p>
                  <p className={cls("mt-1.5 text-xs font-medium", slugAvail ? "text-accent" : "text-red-400")}>
                    {slugAvail ? "✓ Available" : "✗ Already taken — try different names"}
                  </p>
                </div>
              )}
              {errs.submit && <p className="text-sm text-red-400">{errs.submit}</p>}
              <button onClick={() => v1() && setStep(2)} disabled={!slug || slugAvail === false}
                className="w-full rounded-full bg-accent py-3.5 text-sm font-semibold text-background shadow-soft transition hover:opacity-90 disabled:opacity-30">
                {lang === "am" ? "ቀጥል →" : lang === "om" ? "Itti fufaa →" : "Continue →"}
              </button>
              <p className="text-center text-sm text-primary/35">
                {t.hero_signin}{" "}
                <a href="/login" className="text-accent hover:underline">{t.hero_signin_link}</a>
              </p>
            </div>
          )}

          {/* Step 2 */}
          {step === 2 && (
            <div className="space-y-7">
              <div className="text-center">
                <h1 className="font-display text-3xl">{lang === "am" ? "መለያ ፍጠሩ" : lang === "om" ? "Herrega uumaa" : "Create your account"}</h1>
                <p className="mt-2 text-sm text-primary/45">{lang === "am" ? "ድረ-ገጻቸሁን ለማስተዳደር ይጠቀሙበታሉ።" : "You'll use these to log in and manage your site."}</p>
              </div>
              <div className="space-y-4">
                {[
                  { k: "email" as const, t: "email", l: lang === "am" ? "ኢሜይል" : "Email address", ph: "you@example.com" },
                  { k: "phone" as const, t: "tel", l: lang === "am" ? "ስልክ ቁጥር" : "Phone number", ph: "+251 9XX XXX XXX" },
                ].map(({ k, t: type, l, ph }) => (
                  <div key={k}>
                    <label className="mb-1.5 block text-xs font-medium uppercase tracking-widest text-primary/40">{l}</label>
                    <input type={type} value={form[k]} onChange={set(k)} placeholder={ph} className={inputClass(errs[k])} />
                    {errs[k] && <p className="mt-1 text-xs text-red-400">{errs[k]}</p>}
                  </div>
                ))}
                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-widest text-primary/40">
                    {lang === "am" ? "የሚስጥር ቁጥር" : "Password"}
                  </label>
                  <PasswordInput value={form.password} onChange={set("password")} placeholder={lang === "am" ? "ቢያንስ 8 ፊደሎች" : "At least 8 characters"} error={errs.password} />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-widest text-primary/40">
                    {lang === "am" ? "የሚስጥር ቁጥር አረጋግጥ" : "Confirm password"}
                  </label>
                  <PasswordInput value={form.confirmPassword} onChange={set("confirmPassword")} placeholder={lang === "am" ? "ደግሙ" : "Repeat"} error={errs.confirmPassword} />
                </div>
              </div>
              {errs.submit && <p className="text-sm text-red-400">{errs.submit}</p>}
              <div className="flex gap-3">
                <button onClick={() => setStep(1)} className="flex-1 rounded-full border border-accent/25 py-3.5 text-sm text-primary/50 transition hover:border-accent/50 hover:text-primary">
                  ← Back
                </button>
                <button onClick={submitReg} disabled={busy} className="flex-[2] rounded-full bg-accent py-3.5 text-sm font-semibold text-background transition hover:opacity-90 disabled:opacity-30">
                  {busy ? "Creating…" : lang === "am" ? "መለያ ፍጠሩ →" : "Create account →"}
                </button>
              </div>
            </div>
          )}

          {/* Step 3 */}
          {step === 3 && (
            <div className="space-y-7 text-center">
              <div>
                <div className="mx-auto mb-5 flex h-18 w-18 items-center justify-center rounded-full bg-accent/10 text-4xl">✦</div>
                <h1 className="font-display text-3xl">{lang === "am" ? "ሊንካቸሁ ዝግጁ ነው!" : "Your link is ready!"}</h1>
                <p className="mt-2 text-sm text-primary/45">{lang === "am" ? "ክፍያ ከፈፀሙ በኋላ ከእንግዶቻቸሁ ጋር ያካፍሉ።" : "Complete setup, then share with all your guests."}</p>
              </div>
              <div className="rounded-2xl border border-accent/25 bg-accent/5 p-5">
                <p className="mb-2 text-xs uppercase tracking-widest text-primary/35">{lang === "am" ? "የጥሪ ሊንካቸሁ" : "Your invitation link"}</p>
                <p className="font-display text-lg break-all text-accent">{link}</p>
                <button onClick={copyLink} className="mt-3 rounded-full border border-accent/35 px-5 py-2 text-xs font-medium text-primary transition hover:bg-accent/10">
                  {copied ? "✓ Copied!" : lang === "am" ? "ሊንኩን ቅዳ" : "Copy link"}
                </button>
              </div>
              <div className="rounded-2xl border border-primary/8 bg-primary/3 p-5 text-left space-y-2 text-sm text-primary/50">
                <p className="font-semibold text-primary text-sm">{lang === "am" ? "ቀጣይ:" : "What's next:"}</p>
                <p>✓ {lang === "am" ? "አንድ ጊዜ ክፍያ ፈጽሙ (10,000 ብር)" : "Complete one-time payment (10,000 ETB)"}</p>
                <p>✓ {lang === "am" ? "ድረ-ገጻቸሁን ብጁ ያድርጉ" : "Customise your wedding site"}</p>
                <p>✓ {lang === "am" ? "ሊንኩን ከሁሉም እንግዶቻቸሁ ጋር ያካፍሉ" : "Share the link with all your guests"}</p>
              </div>
              <button onClick={() => setStep(4)} className="w-full rounded-full bg-accent py-3.5 text-sm font-semibold text-background shadow-soft transition hover:opacity-90">
                {lang === "am" ? "ወደ ክፍያ ቀጥል →" : "Continue to activation →"}
              </button>
            </div>
          )}

          {/* Step 4 */}
          {step === 4 && (
            <div className="space-y-7 text-center">
              <div>
                <div className="mx-auto mb-5 flex h-18 w-18 items-center justify-center rounded-full bg-accent/10 text-4xl">✦</div>
                <h1 className="font-display text-3xl">{lang === "am" ? "ድረ-ገጻቸሁን አስጀምሩ" : "Activate your site"}</h1>
                <p className="mt-2 text-sm text-primary/45">{lang === "am" ? "አንድ ጊዜ ክፍያ — ለዘለዓለም መዳረሻ።" : "One-time payment — lifetime access."}</p>
              </div>
              <div className="rounded-2xl border border-accent/25 bg-accent/5 p-6 space-y-3 text-left">
                {[
                  { l: lang === "am" ? "የሠርግ ጥሪ ድረ-ገጽ" : "Wedding invitation site", v: "10,000 ETB", bold: true },
                  { l: lang === "am" ? "የዕድሜ ልክ መዳረሻ" : "Lifetime access", v: "✓" },
                  { l: lang === "am" ? "ሁሉም ባህሪያት" : "All features included", v: "✓" },
                ].map(({ l, v, bold }) => (
                  <div key={l} className="flex items-center justify-between text-sm">
                    <span className="text-primary/55">{l}</span>
                    <span className={cls(bold ? "font-semibold text-primary" : "text-accent font-medium")}>{v}</span>
                  </div>
                ))}
                <div className="border-t border-accent/20 pt-3 flex items-center justify-between font-semibold">
                  <span>{lang === "am" ? "ጠቅላላ" : "Total"}</span>
                  <span className="font-display text-2xl">10,000 ETB</span>
                </div>
              </div>
              {errs.submit && <p className="text-sm text-red-400">{errs.submit}</p>}
              <button onClick={activateSite} disabled={busy}
                className="w-full rounded-full bg-accent py-4 text-sm font-semibold text-background shadow-soft transition hover:opacity-90 disabled:opacity-30">
                {busy ? "Activating…" : lang === "am" ? "ድረ-ገጻቸሁን አስጀምሩ →" : "Activate my site →"}
              </button>
              <p className="text-xs text-primary/30">{lang === "am" ? "ወዲያው ይከፈታል" : "Your site activates immediately."}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  // ── Hero page ─────────────────────────────────────────────────────────────

  return (
    <div className="min-h-dvh bg-background text-primary font-body overflow-x-hidden">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden">
        {/* Soft background glow */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-accent/8 blur-3xl" />
          <div className="absolute top-20 right-0 h-64 w-64 rounded-full bg-rose/8 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-4xl px-6 py-20 text-center md:py-28">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/8 px-4 py-1.5 font-display text-xs tracking-[0.25em] text-accent uppercase">
            <span>✦</span> {t.hero_eyebrow}
          </p>
          <h1 className="mb-6 font-display text-4xl leading-tight sm:text-5xl md:text-6xl lg:text-7xl">
            {t.hero_h1a}<br />
            <em className="not-italic text-accent">{t.hero_h1b}</em>
          </h1>
          <p className="mx-auto mb-10 max-w-lg text-base text-primary/55 sm:text-lg leading-relaxed">{t.hero_sub}</p>
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <button onClick={() => setMode("register")}
              className="w-full max-w-xs rounded-full bg-accent px-8 py-3.5 text-sm font-semibold text-background shadow-soft transition hover:opacity-90 sm:w-auto">
              {t.hero_cta}
            </button>
            <a href="/login" className="text-sm text-primary/45 hover:text-primary transition">
              {t.hero_signin} <span className="text-accent">{t.hero_signin_link}</span>
            </a>
          </div>
        </div>
      </section>

      {/* Section strip */}
      <div className="border-y border-accent/12 bg-accent/4 py-4">
        <div className="mx-auto max-w-5xl overflow-x-auto px-6">
          <div className="flex gap-4 whitespace-nowrap pb-1">
            {["Envelope", "Hero", "Love Story", "Gallery", "RSVP", "Schedule", "Countdown", "Wishes", "Locations", "Guest Uploads"].map(s => (
              <span key={s} className="rounded-full border border-accent/20 px-4 py-1.5 text-xs font-medium text-accent/65">{s}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Features */}
      <section className="mx-auto max-w-5xl px-6 py-20">
        <h2 className="mb-3 text-center font-display text-3xl sm:text-4xl">{t.features_title}</h2>
        <p className="mb-12 text-center text-sm text-primary/40">Everything you need for a perfect digital invitation.</p>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {t.feat.map((f) => (
            <div key={f.t} className="group rounded-2xl border border-accent/15 bg-accent/3 p-6 transition-all duration-300 hover:border-accent/35 hover:bg-accent/8 hover:-translate-y-0.5 hover:shadow-soft">
              <span className="mb-3 block font-display text-2xl text-accent">{f.icon}</span>
              <h3 className="mb-1.5 font-display text-lg">{f.t}</h3>
              <p className="text-sm leading-relaxed text-primary/50">{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-accent/12 bg-accent/4 py-20">
        <div className="mx-auto max-w-4xl px-6">
          <h2 className="mb-14 text-center font-display text-3xl sm:text-4xl">{t.steps_title}</h2>
          <div className="grid gap-10 md:grid-cols-3 md:gap-8">
            {t.steps.map((s) => (
              <div key={s.t} className="text-center">
                <span className="mb-5 block font-display text-5xl font-bold text-accent/20">{s.n}</span>
                <h3 className="mb-2 font-display text-xl">{s.t}</h3>
                <p className="text-sm leading-relaxed text-primary/50">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="mx-auto max-w-2xl px-6 py-20 text-center">
        <p className="mb-3 font-display text-sm uppercase tracking-[0.25em] text-accent">Pricing</p>
        <h2 className="mb-4 font-display text-4xl sm:text-5xl">{t.pricing_title}</h2>
        <p className="mb-10 text-primary/50">{t.pricing_sub}</p>
        <div className="mb-8 inline-block rounded-3xl border border-accent/25 bg-accent/5 px-10 py-8">
          <p className="font-display text-6xl font-bold">10,000</p>
          <p className="mt-1 text-lg font-medium text-accent">ETB</p>
          <p className="mt-3 text-sm text-primary/40">One-time · Lifetime access · All features</p>
        </div>
        <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <button onClick={() => setMode("register")}
            className="w-full max-w-xs rounded-full bg-accent px-8 py-3.5 text-sm font-semibold text-background shadow-soft transition hover:opacity-90 sm:w-auto">
            {t.pricing_cta}
          </button>
          <a href="/login" className="text-sm text-primary/40 hover:text-primary transition">
            {t.hero_signin} <span className="text-accent">{t.hero_signin_link}</span>
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-accent/12 py-8 text-center">
        <p className="text-xs text-primary/30">
          {t.footer} <a href="https://jiruutech.com" className="text-accent hover:underline">JiruuTech</a>
        </p>
      </footer>



    </div>
  );
}
