import { useEffect, useState } from "react";

// ── i18n ─────────────────────────────────────────────────────────────────────

type Lang = "en" | "am" | "om";

const LANG_KEY = "landing_lang";

const i18n: Record<Lang, {
  tagline: string; headline1: string; headline2: string; sub: string;
  cta: string; signin: string; haveAccount: string;
  features: string; howItWorks: string; pricing: string;
  featList: { title: string; desc: string }[];
  steps: { title: string; desc: string }[];
  priceTitle: string; priceSub: string; priceCta: string;
  footerBy: string;
  langLabel: string;
}> = {
  en: {
    tagline: "Your love story deserves a beautiful home",
    headline1: "Create your wedding",
    headline2: "invitation site",
    sub: "A stunning, full-featured wedding website with RSVP, photo gallery, love story, schedule and more. Ready in minutes.",
    cta: "Create your invitation →",
    signin: "Sign in",
    haveAccount: "Already have an account?",
    features: "Everything you need",
    howItWorks: "How it works",
    pricing: "One-time, 10,000 ETB",
    featList: [
      { title: "Beautiful Design", desc: "Elegant Champagne Editorial theme crafted for weddings." },
      { title: "Digital Invitations", desc: "Animated envelope reveal that sets the perfect mood." },
      { title: "RSVP Management", desc: "Collect RSVPs, track attendance, export as CSV." },
      { title: "Photo Gallery", desc: "Share your story and let guests upload memories." },
      { title: "Background Music", desc: "Set the mood with your song playing softly." },
      { title: "Three Languages", desc: "English, Amharic and Afaan Oromoo — every guest welcome." },
    ],
    steps: [
      { title: "Enter your names", desc: "We generate your unique link from both names, e.g. invite.jiruutech.com/abel-and-sara" },
      { title: "Customise your site", desc: "Fill in your date, photos, story, schedule and more from your admin panel." },
      { title: "Share with guests", desc: "Send the link via WhatsApp or Telegram. Guests RSVP and you see it instantly." },
    ],
    priceSub: "Lifetime access. No monthly fees. All features included.",
    priceTitle: "One-time, 10,000 ETB",
    priceCta: "Create your invitation →",
    footerBy: "Wedding Invitations by",
    langLabel: "Language",
  },
  am: {
    tagline: "የእናንተ የፍቅር ታሪክ ቆንጆ መኖሪያ ይገባዋል",
    headline1: "የሠርግ ጥሪዎን",
    headline2: "ድረ-ገጽ ፍጠሩ",
    sub: "ሙሉ ባህሪያት ያለው ቆንጆ የሠርግ ድረ-ገጽ — RSVP፣ ፎቶ ጋለሪ፣ የፍቅር ታሪክ፣ መርሃ ግብር እና ተጨማሪ። በደቂቃዎች ዝግጁ።",
    cta: "ጥሪዎን ፍጠሩ →",
    signin: "ግባ",
    haveAccount: "መለያ አለዎት?",
    features: "ሁሉም ያስፈልጉዎ ነገሮች",
    howItWorks: "እንዴት ይሰራል",
    pricing: "አንድ ጊዜ ክፍያ፣ 10,000 ብር",
    featList: [
      { title: "ቆንጆ ዲዛይን", desc: "ለሠርግ የተሰናዳ ኤሌጋንት ቻምፔኒ ዘዬ።" },
      { title: "ዲጂታል ጥሪ", desc: "አኒሜሽን ያለው የፖስታ ሳጥን ግልጽ ማሳያ።" },
      { title: "RSVP አስተዳደር", desc: "RSVP ሰብስቡ፣ ተሳትፎ ይከታተሉ፣ CSV ወደ ውጭ ያስወጡ።" },
      { title: "ፎቶ ጋለሪ", desc: "ታሪኮን ያካፍሉ እና እንግዶች ፎቶ እንዲያስቀምጡ ይፍቀዱ።" },
      { title: "የዳራ ሙዚቃ", desc: "እንግዶች ሲጎበኙ ዘፈኖን ያጫወቱ።" },
      { title: "ሦስት ቋንቋዎች", desc: "ዓማርኛ፣ እንግሊዝኛ እና አፋን ኦሮሞ።" },
    ],
    steps: [
      { title: "ስሞቻቸሁን አስገቡ", desc: "ሁለቱ ስሞች የልጆቻቸው ልዩ ሊንክ ይፈጥሩ፣ ለምሳሌ invite.jiruutech.com/abel-and-sara" },
      { title: "ድረ-ገጻቸሁን ብጁ ያድርጉ", desc: "ቀናት፣ ፎቶዎች፣ ታሪኩ፣ መርሃ ግብር እና ሌሎችን ከአስተዳዳሪ ፓነሉ ይሙሉ።" },
      { title: "ከእንግዶቻቸሁ ጋር ያካፍሉ", desc: "ሊንኩን በዋትሳፕ ወይም ቴሌግራም ላኩ። እንግዶቹ RSVP ሲሞሉ ወዲያው ያዩታሉ።" },
    ],
    priceSub: "የዕድሜ ልክ መዳረሻ። ወርሃዊ ክፍያ የለም። ሁሉም ባህሪያት ተካተዋል።",
    priceTitle: "አንድ ጊዜ ክፍያ፣ 10,000 ብር",
    priceCta: "ጥሪዎን ፍጠሩ →",
    footerBy: "Wedding Invitations by",
    langLabel: "ቋንቋ",
  },
  om: {
    tagline: "Seenaa jaalallee keessan mana bareedaa argachuu qaba",
    headline1: "Marsariitii affeerraa",
    headline2: "cimmaa keessan uumaa",
    sub: "Marsariitii cimmaa guutuu – RSVP, galarii suuraa, seenaa jaalala, sagantaa fi dabalataas. Daqiiqaadhuma keessatti qophaa'a.",
    cta: "Affeerraa keessan uumaa →",
    signin: "Seeni",
    haveAccount: "Herrega qabduu?",
    features: "Wanti barbaaddan hunda",
    howItWorks: "Akkamitti hojjata",
    pricing: "Yeroo tokko, Birr 10,000",
    featList: [
      { title: "Dizaayinii Bareedaa", desc: "Dizaayinii cimmaa affeerraa cimmaa." },
      { title: "Affeerraa Dijitaalaa", desc: "Agarsiisa unwrapping animation bareedaa." },
      { title: "Bulchiinsa RSVP", desc: "RSVP sassaabi, hirmaannaa hordofi, CSV gadi baasi." },
      { title: "Galarii Suuraa", desc: "Seenaa keessan qoodaa, keessummoonnis suuraas guuruu danda'u." },
      { title: "Muuziqaa Boqonnaa", desc: "Walaloo keessan yeroo keessummoonni ilaalanitti taphisiisi." },
      { title: "Afaan Sadii", desc: "Afaan Oromoo, Amaariffaa fi Ingliffaa." },
    ],
    steps: [
      { title: "Maqaa keessan galchaa", desc: "Maqaalee lamaan irraa link addaa uumna, fkn invite.jiruutech.com/abel-and-sara" },
      { title: "Marsariitii keessan gulaali", desc: "Guyyaa, suuraa, seenaa, sagantaa fi kan biroo guuti." },
      { title: "Keessummoota waliin qoodi", desc: "Link WhatsApp ykn Telegram ergaa. RSVP utumaa hin turiin argu." },
    ],
    priceSub: "Seenaa yeroo hundaa. Kafaltii ji'aa hin qabdu. Amaloota hunda dabalata.",
    priceTitle: "Yeroo tokko, Birr 10,000",
    priceCta: "Affeerraa keessan uumaa →",
    footerBy: "Wedding Invitations by",
    langLabel: "Afaan",
  },
};

const LANG_NAMES: Record<Lang, string> = { en: "English", am: "አማርኛ", om: "Afaan Oromoo" };
const FEAT_ICONS = ["✦", "✉", "✓", "◎", "♪", "⌖"];
const STEP_NUMS = ["01", "02", "03"];

// ── API helpers ───────────────────────────────────────────────────────────────

async function checkSlug(groom: string, bride: string) {
  const r = await fetch(`/api/register/check-slug?groom=${encodeURIComponent(groom)}&bride=${encodeURIComponent(bride)}`);
  return r.json() as Promise<{ slug: string; available: boolean }>;
}

async function register(body: { groomName: string; brideName: string; email: string; phone: string; password: string }) {
  const r = await fetch("/api/register", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error ?? "Registration failed.");
  return data as { token: string; slug: string };
}

async function activate(slug: string, token: string) {
  const r = await fetch(`/api/${slug}/pay/init`, {
    method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: "{}",
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error ?? "Activation failed.");
  return data as { checkoutUrl: string };
}

// ── Types ─────────────────────────────────────────────────────────────────────

type Step = 1 | 2 | 3 | 4;
interface FormData { groomName: string; brideName: string; email: string; phone: string; password: string; confirmPassword: string; }

// ── Step dot ──────────────────────────────────────────────────────────────────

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

function inputCls(err?: string) {
  return `w-full rounded-2xl border ${err ? "border-red-400" : "border-accent/30"} bg-accent/5 px-4 py-3 text-sm text-primary outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20 placeholder:text-primary/30`;
}

// ── Main ──────────────────────────────────────────────────────────────────────

export default function LandingPage() {
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem(LANG_KEY) as Lang) ?? "en");
  const [mode, setMode] = useState<"hero" | "register">("hero");
  const [step, setStep] = useState<Step>(1);
  const [form, setForm] = useState<FormData>({ groomName: "", brideName: "", email: "", phone: "", password: "", confirmPassword: "" });
  const [slug, setSlug] = useState("");
  const [slugAvail, setSlugAvail] = useState<boolean | null>(null);
  const [errors, setErrors] = useState<Partial<FormData & { submit: string }>>({});
  const [busy, setBusy] = useState(false);
  const [token, setToken] = useState("");
  const [copied, setCopied] = useState(false);

  const t = i18n[lang];

  useEffect(() => { localStorage.setItem(LANG_KEY, lang); }, [lang]);

  // Auto-check slug
  useEffect(() => {
    if (!form.groomName || !form.brideName) { setSlug(""); setSlugAvail(null); return; }
    const id = setTimeout(async () => {
      const r = await checkSlug(form.groomName, form.brideName).catch(() => ({ slug: "", available: false }));
      setSlug(r.slug); setSlugAvail(r.available);
    }, 400);
    return () => clearTimeout(id);
  }, [form.groomName, form.brideName]);

  const set = (k: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(f => ({ ...f, [k]: e.target.value }));
    setErrors(er => ({ ...er, [k]: undefined }));
  };

  function validateStep1() {
    const e: typeof errors = {};
    if (!form.groomName.trim()) e.groomName = lang === "am" ? "የሙሽሬውን ስም ያስገቡ" : "Enter groom's name";
    if (!form.brideName.trim()) e.brideName = lang === "am" ? "የሙሽሪቷን ስም ያስገቡ" : "Enter bride's name";
    if (slugAvail === false) e.submit = "This link is already taken. Try different names.";
    setErrors(e); return Object.keys(e).length === 0;
  }

  function validateStep2() {
    const e: typeof errors = {};
    if (!form.email.includes("@")) e.email = "Enter a valid email address";
    if (!form.phone.trim()) e.phone = "Enter your phone number";
    if (form.password.length < 8) e.password = "Password must be at least 8 characters";
    if (form.password !== form.confirmPassword) e.confirmPassword = "Passwords don't match";
    setErrors(e); return Object.keys(e).length === 0;
  }

  async function submitReg() {
    if (!validateStep2()) return;
    setBusy(true); setErrors({});
    try {
      const r = await register({ groomName: form.groomName, brideName: form.brideName, email: form.email, phone: form.phone, password: form.password });
      setToken(r.token);
      localStorage.setItem("admin_token", r.token);
      setStep(3);
    } catch (err) {
      setErrors({ submit: err instanceof Error ? err.message : "Registration failed." });
    } finally { setBusy(false); }
  }

  async function activateSite() {
    setBusy(true); setErrors({});
    try {
      const r = await activate(slug, token);
      window.location.href = r.checkoutUrl;
    } catch (err) {
      setErrors({ submit: err instanceof Error ? err.message : "Activation failed." });
    } finally { setBusy(false); }
  }

  function copyLink() {
    navigator.clipboard?.writeText(`${window.location.origin}/${slug}`)
      .then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); });
  }

  const link = `${typeof window !== "undefined" ? window.location.origin : ""}/${slug}`;

  // ── Language switcher ─────────────────────────────────────────────────────

  const LangSwitcher = () => (
    <div className="flex items-center gap-1 rounded-full border border-accent/30 p-1">
      {(["en", "am", "om"] as Lang[]).map(l => (
        <button key={l} onClick={() => setLang(l)}
          className={`rounded-full px-3 py-1 text-xs font-medium transition
            ${lang === l ? "bg-accent text-background" : "text-primary/50 hover:text-primary"}`}>
          {LANG_NAMES[l]}
        </button>
      ))}
    </div>
  );

  // ── Registration form ─────────────────────────────────────────────────────

  if (mode === "register") return (
    <div className="min-h-dvh bg-background text-primary font-body flex flex-col items-center justify-center px-4 py-16">
      <div className="mb-8 flex flex-col items-center gap-4">
        <button onClick={() => setMode("hero")} className="font-display text-xl text-primary/40 hover:text-primary transition">
          ← Wedding Invitations
        </button>
        <LangSwitcher />
      </div>

      {/* Steps */}
      <div className="mb-10 flex items-center gap-3">
        {([1, 2, 3, 4] as Step[]).map((n, i) => (
          <div key={n} className="flex items-center gap-3">
            <StepDot n={n} current={step} />
            {i < 3 && <div className={`h-px w-8 ${step > n ? "bg-accent" : "bg-primary/10"}`} />}
          </div>
        ))}
      </div>

      <div className="w-full max-w-md">

        {/* Step 1: Names */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="text-center">
              <h1 className="font-display text-3xl">{lang === "am" ? "ስሞቻቸሁ" : lang === "om" ? "Maqaa keessan" : "Your names"}</h1>
              <p className="mt-2 text-sm text-primary/50">{lang === "am" ? "ሁለቱ ስሞች የልዩ ሊንኩን ይፈጥሩ።" : lang === "om" ? "Maqaalee lamaan irraa link addaa uumna." : "We'll create your unique link from your names."}</p>
            </div>
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-widest text-primary/50">
                  {lang === "am" ? "የሙሽሬው ስም" : lang === "om" ? "Maqaa Mireessaa" : "Groom's name"}
                </label>
                <input value={form.groomName} onChange={set("groomName")} className={inputCls(errors.groomName)} placeholder={lang === "am" ? "ለምሳሌ፣ አቤል" : lang === "om" ? "Fkn, Abebe" : "e.g. Abel"} />
                {errors.groomName && <p className="mt-1 text-xs text-red-400">{errors.groomName}</p>}
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-widest text-primary/50">
                  {lang === "am" ? "የሙሽሪቷ ስም" : lang === "om" ? "Maqaa Citaa" : "Bride's name"}
                </label>
                <input value={form.brideName} onChange={set("brideName")} className={inputCls(errors.brideName)} placeholder={lang === "am" ? "ለምሳሌ፣ ሳራ" : lang === "om" ? "Fkn, Caaltuu" : "e.g. Sara"} />
                {errors.brideName && <p className="mt-1 text-xs text-red-400">{errors.brideName}</p>}
              </div>
            </div>
            {slug && (
              <div className={`rounded-2xl border p-4 text-sm transition-all ${slugAvail ? "border-accent/40 bg-accent/5" : "border-red-400/40 bg-red-400/5"}`}>
                <p className="text-xs uppercase tracking-widest text-primary/40 mb-1">
                  {lang === "am" ? "የጥሪ ሊንክ" : lang === "om" ? "Link affeerraa" : "Your invitation link"}
                </p>
                <p className="font-display text-lg break-all">
                  <span className="text-primary/40">invite.jiruutech.com/</span>
                  <span className={slugAvail ? "text-accent" : "text-red-400"}>{slug}</span>
                </p>
                <p className={`mt-2 text-xs ${slugAvail ? "text-accent" : "text-red-400"}`}>
                  {slugAvail ? "✓ Available" : "✗ Already taken — try different names"}
                </p>
              </div>
            )}
            {errors.submit && <p className="text-sm text-red-400">{errors.submit}</p>}
            <button onClick={() => validateStep1() && setStep(2)} disabled={!slug || slugAvail === false}
              className="w-full rounded-full bg-accent py-3.5 text-sm font-semibold text-background transition hover:opacity-90 disabled:opacity-30">
              {lang === "am" ? "ቀጥል →" : lang === "om" ? "Itti fufaa →" : "Continue →"}
            </button>
            <p className="text-center text-sm text-primary/40">
              {t.haveAccount}{" "}
              <a href="/login" className="text-accent hover:underline">{t.signin}</a>
            </p>
          </div>
        )}

        {/* Step 2: Account */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="text-center">
              <h1 className="font-display text-3xl">{lang === "am" ? "መለያ ፍጠሩ" : lang === "om" ? "Herrega uumaa" : "Create your account"}</h1>
              <p className="mt-2 text-sm text-primary/50">{lang === "am" ? "ድረ-ገጻቸሁን ለማስተዳደር ይጠቀሙበታል።" : lang === "om" ? "Marsariitii keessan bulchuuf itti fayyadamtu." : "You'll use these to log in and manage your site."}</p>
            </div>
            <div className="space-y-4">
              {[
                { k: "email" as const, label: lang === "am" ? "ኢሜይል" : lang === "om" ? "Imeeyilii" : "Email address", type: "email", placeholder: "you@example.com" },
                { k: "phone" as const, label: lang === "am" ? "ስልክ ቁጥር" : lang === "om" ? "Lakkoofsa bilbilaa" : "Phone number", type: "tel", placeholder: "+251 9XX XXX XXX" },
                { k: "password" as const, label: lang === "am" ? "የሚስጥር ቁጥር" : lang === "om" ? "Jecha darbii" : "Password", type: "password", placeholder: lang === "am" ? "ቢያንስ 8 ፊደሎች" : "At least 8 characters" },
                { k: "confirmPassword" as const, label: lang === "am" ? "የሚስጥር ቁጥር አረጋግጥ" : lang === "om" ? "Jecha darbii mirkaneessi" : "Confirm password", type: "password", placeholder: lang === "am" ? "ደግሙ" : "Repeat" },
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
                ←
              </button>
              <button onClick={submitReg} disabled={busy} className="flex-[2] rounded-full bg-accent py-3.5 text-sm font-semibold text-background transition hover:opacity-90 disabled:opacity-30">
                {busy ? (lang === "am" ? "በመፍጠር ላይ…" : "Creating…") : (lang === "am" ? "መለያ ፍጠሩ →" : lang === "om" ? "Herrega uumaa →" : "Create account →")}
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Link ready */}
        {step === 3 && (
          <div className="space-y-6 text-center">
            <div>
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-accent/10 text-3xl text-accent">✦</div>
              <h1 className="font-display text-3xl">{lang === "am" ? "ሊንካቸሁ ዝግጁ ነው!" : lang === "om" ? "Link keessan qophaa'a!" : "Your link is ready!"}</h1>
              <p className="mt-2 text-sm text-primary/50">{lang === "am" ? "ክፍያ ከፈፀሙ በኋላ ከእንግዶቻቸሁ ጋር ያካፍሉ።" : "Share with guests after you complete setup."}</p>
            </div>
            <div className="rounded-2xl border border-accent/30 bg-accent/5 p-5">
              <p className="text-xs uppercase tracking-widest text-primary/40 mb-2">{lang === "am" ? "የጥሪ ሊንካቸሁ" : "Your invitation link"}</p>
              <p className="font-display text-xl break-all text-accent">{link}</p>
              <button onClick={copyLink} className="mt-3 rounded-full border border-accent/40 px-5 py-2 text-xs font-medium text-primary transition hover:bg-accent/10">
                {copied ? "✓ Copied!" : (lang === "am" ? "ሊንኩን ቅዳ" : lang === "om" ? "Link Copy godhi" : "Copy link")}
              </button>
            </div>
            <div className="rounded-2xl border border-primary/10 bg-primary/5 p-5 text-left space-y-2 text-sm text-primary/60">
              <p className="font-semibold text-primary">{lang === "am" ? "ቀጣይ:" : lang === "om" ? "Itti aanee:" : "What's next:"}</p>
              <p>✓ {lang === "am" ? "አንድ ጊዜ ክፍያ ፈጽሙ (10,000 ብር)" : lang === "om" ? "Kafaltii yeroo tokko kafali (Birr 10,000)" : "Pay the one-time fee (10,000 ETB)"}</p>
              <p>✓ {lang === "am" ? "የሠርግ ድረ-ገጻቸሁን ብጁ ያድርጉ" : lang === "om" ? "Marsariitii cimmaa keessan gulaali" : "Customise your wedding site"}</p>
              <p>✓ {lang === "am" ? "ሊንኩን ከሁሉም እንግዶቻቸሁ ጋር ያካፍሉ" : lang === "om" ? "Link keessummoota hundaan qoodi" : "Share the link with all guests"}</p>
            </div>
            {errors.submit && <p className="text-sm text-red-400">{errors.submit}</p>}
            <button onClick={() => setStep(4)} className="w-full rounded-full bg-accent py-3.5 text-sm font-semibold text-background transition hover:opacity-90">
              {lang === "am" ? "ወደ ክፍያ ቀጥል →" : lang === "om" ? "Kafaltii itti fufaa →" : "Continue to activation →"}
            </button>
          </div>
        )}

        {/* Step 4: Activate */}
        {step === 4 && (
          <div className="space-y-6 text-center">
            <div>
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-accent/10 text-3xl">✦</div>
              <h1 className="font-display text-3xl">{lang === "am" ? "ድረ-ገጻቸሁን አስጀምሩ" : lang === "om" ? "Marsariitii keessan jalqabsiisi" : "Activate your site"}</h1>
              <p className="mt-2 text-sm text-primary/50">{lang === "am" ? "አንድ ጊዜ ክፍያ — ለዘለዓለም መዳረሻ።" : lang === "om" ? "Kafaltii yeroo tokko — seenaa yeroo hundaa." : "One-time payment — lifetime access."}</p>
            </div>
            <div className="rounded-2xl border border-accent/30 bg-accent/5 p-6 space-y-3 text-left">
              {[
                { label: lang === "am" ? "የሠርግ ጥሪ ድረ-ገጽ" : "Wedding invitation site", value: "10,000 ETB" },
                { label: lang === "am" ? "የዕድሜ ልክ መዳረሻ" : "Lifetime access", value: "✓" },
                { label: lang === "am" ? "ሁሉም ባህሪያት" : "All features", value: "✓" },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center justify-between text-sm">
                  <span className="text-primary/60">{label}</span>
                  <span className={value === "✓" ? "text-accent font-medium" : "font-semibold"}>{value}</span>
                </div>
              ))}
              <div className="border-t border-accent/20 pt-3 flex items-center justify-between font-semibold">
                <span>{lang === "am" ? "ጠቅላላ" : lang === "om" ? "Waligalaan" : "Total"}</span>
                <span className="font-display text-xl">10,000 ETB</span>
              </div>
            </div>
            {errors.submit && <p className="text-sm text-red-400">{errors.submit}</p>}
            <button onClick={activateSite} disabled={busy} className="w-full rounded-full bg-accent py-4 text-sm font-semibold text-background transition hover:opacity-90 disabled:opacity-30">
              {busy ? (lang === "am" ? "በማስጀመር ላይ…" : "Activating…") : (lang === "am" ? "ድረ-ገጻቸሁን አስጀምሩ →" : lang === "om" ? "Marsariitii jalqabsiisi →" : "Activate my site →")}
            </button>
            <p className="text-xs text-primary/30">{lang === "am" ? "ወዲያው ይከፈታል" : lang === "om" ? "Hatattamaan banama" : "Your site activates immediately."}</p>
          </div>
        )}
      </div>
    </div>
  );

  // ── Hero page ─────────────────────────────────────────────────────────────

  return (
    <div className="min-h-dvh bg-background text-primary font-body">

      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-accent/20 bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3">
          <span className="font-display text-xl tracking-wide">Wedding Invitations</span>
          <div className="flex items-center gap-2">
            {/* Language switcher inline */}
            <div className="hidden sm:flex items-center gap-1 rounded-full border border-accent/20 p-0.5">
              {(["en", "am", "om"] as Lang[]).map(l => (
                <button key={l} onClick={() => setLang(l)}
                  className={`rounded-full px-2.5 py-1 text-xs font-medium transition
                    ${lang === l ? "bg-accent text-background" : "text-primary/50 hover:text-primary"}`}>
                  {l === "en" ? "EN" : l === "am" ? "አማ" : "ORM"}
                </button>
              ))}
            </div>
            <a href="/login" className="text-sm text-primary/50 hover:text-primary transition px-3 py-2">{t.signin}</a>
            <button onClick={() => setMode("register")} className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-background transition hover:opacity-90">
              {t.cta.replace(" →", "")}
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-3xl px-6 py-20 text-center">
        <p className="mb-4 font-display text-sm uppercase tracking-[0.3em] text-accent">{t.tagline}</p>
        <h1 className="mb-6 font-display text-5xl leading-tight md:text-6xl">
          {t.headline1} <br />
          <em className="not-italic text-accent">{t.headline2}</em>
        </h1>
        <p className="mx-auto mb-10 max-w-xl text-lg text-primary/70">{t.sub}</p>
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
          <button onClick={() => setMode("register")} className="rounded-full bg-accent px-8 py-3.5 text-sm font-medium text-background transition hover:opacity-90">
            {t.cta}
          </button>
          <a href="/login" className="rounded-full border border-accent/40 px-8 py-3.5 text-sm font-medium text-primary transition hover:border-accent hover:bg-accent/5">
            {t.haveAccount} {t.signin} →
          </a>
        </div>
        {/* Mobile language switcher */}
        <div className="mt-8 flex justify-center sm:hidden">
          <div className="flex items-center gap-1 rounded-full border border-accent/20 p-0.5">
            {(["en", "am", "om"] as Lang[]).map(l => (
              <button key={l} onClick={() => setLang(l)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition
                  ${lang === l ? "bg-accent text-background" : "text-primary/50 hover:text-primary"}`}>
                {LANG_NAMES[l]}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Section strip */}
      <section className="border-y border-accent/20 bg-accent/5 py-5">
        <div className="mx-auto max-w-5xl overflow-x-auto px-6">
          <div className="flex gap-5 whitespace-nowrap">
            {["Envelope", "Hero", "Love Story", "Gallery", "RSVP", "Schedule", "Countdown", "Wishes"].map(s => (
              <span key={s} className="rounded-full border border-accent/30 px-4 py-1.5 text-xs text-accent/80">{s}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-5xl px-6 py-20">
        <h2 className="mb-12 text-center font-display text-3xl">{t.features}</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {t.featList.map((f, i) => (
            <div key={f.title} className="rounded-2xl border border-accent/20 bg-accent/5 p-6">
              <span className="mb-3 block font-display text-2xl text-accent">{FEAT_ICONS[i]}</span>
              <h3 className="mb-2 font-display text-lg">{f.title}</h3>
              <p className="text-sm text-primary/60">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-accent/20 bg-accent/5 py-20">
        <div className="mx-auto max-w-4xl px-6">
          <h2 className="mb-12 text-center font-display text-3xl">{t.howItWorks}</h2>
          <div className="grid gap-8 md:grid-cols-3">
            {t.steps.map((s, i) => (
              <div key={s.title} className="text-center">
                <span className="mb-4 block font-display text-4xl text-accent/40">{STEP_NUMS[i]}</span>
                <h3 className="mb-2 font-display text-xl">{s.title}</h3>
                <p className="text-sm text-primary/60">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="mx-auto max-w-2xl px-6 py-20 text-center">
        <h2 className="mb-4 font-display text-4xl">{t.priceTitle}</h2>
        <p className="mb-8 text-primary/60">{t.priceSub}</p>
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
          <button onClick={() => setMode("register")} className="rounded-full bg-accent px-8 py-3.5 text-sm font-medium text-background transition hover:opacity-90">
            {t.priceCta}
          </button>
          <a href="/login" className="rounded-full border border-accent/40 px-8 py-3.5 text-sm font-medium text-primary transition hover:border-accent">
            {t.haveAccount} {t.signin} →
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-accent/20 py-8 text-center text-xs text-primary/40">
        <div className="mb-3 flex justify-center">
          <div className="flex items-center gap-1 rounded-full border border-accent/20 p-0.5">
            {(["en", "am", "om"] as Lang[]).map(l => (
              <button key={l} onClick={() => setLang(l)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition
                  ${lang === l ? "bg-accent text-background" : "text-primary/50 hover:text-primary"}`}>
                {LANG_NAMES[l]}
              </button>
            ))}
          </div>
        </div>
        <p>{t.footerBy} <a href="https://jiruutech.com" className="text-accent hover:underline">JiruuTech</a></p>
      </footer>

    </div>
  );
}
