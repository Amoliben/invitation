import { useEffect, useState } from "react";
import type { ThemeKey } from "../../../../shared/content.ts";
import { adminApi } from "../../lib/api";
import { useAuth } from "../auth";
import { Card, errorText, PageHeader, useToast } from "../ui";

const THEMES: { key: ThemeKey; label: string; desc: string; accent: string; bg: string; preview: string[] }[] = [
  { key: "champagne", label: "Champagne Gold", desc: "Warm ivory & gold — the classic elegant choice.", accent: "#b8975a", bg: "#faf7f2", preview: ["#faf7f2", "#b8975a", "#c97f7f", "#2e2820"] },
  { key: "rose",      label: "Rose Gold",      desc: "Soft blush pinks for a romantic, modern feel.",  accent: "#c05a5a", bg: "#fdf8f7", preview: ["#fdf8f7", "#c05a5a", "#d4848a", "#2e2020"] },
  { key: "blush",     label: "Soft Blush",     desc: "Delicate light pinks — airy and feminine.",       accent: "#e88888", bg: "#fff5f5", preview: ["#fff5f5", "#e88888", "#f5a0a0", "#1e1010"] },
  { key: "lavender",  label: "Lavender",       desc: "Soft purple tones — dreamy and romantic.",        accent: "#8a60b8", bg: "#f8f5ff", preview: ["#f8f5ff", "#8a60b8", "#a880d8", "#1a1028"] },
  { key: "emerald",   label: "Emerald",        desc: "Rich green tones — nature-inspired and fresh.",   accent: "#3a7d60", bg: "#f5faf7", preview: ["#f5faf7", "#3a7d60", "#5a9e7a", "#1a2e22"] },
  { key: "sage",      label: "Sage Green",     desc: "Muted sage — earthy, calm and timeless.",         accent: "#6a9460", bg: "#f5faf4", preview: ["#f5faf4", "#6a9460", "#8ab07a", "#1a2818"] },
  { key: "sapphire",  label: "Sapphire Blue",  desc: "Deep blue elegance — timeless and sophisticated.",accent: "#3a5a9e", bg: "#f5f7fa", preview: ["#f5f7fa", "#3a5a9e", "#5a78be", "#1a1e2e"] },
  { key: "midnight",  label: "Midnight",       desc: "Deep navy with silver — dramatic and bold.",       accent: "#6898b8", bg: "#f5f8fa", preview: ["#f5f8fa", "#6898b8", "#88aace", "#0e1420"] },
  { key: "gold",      label: "Deep Gold",      desc: "Rich warm gold — luxurious and celebratory.",     accent: "#c8902a", bg: "#fdfaf5", preview: ["#fdfaf5", "#c8902a", "#e0aa40", "#2a1e08"] },
  { key: "terracotta",label: "Terracotta",     desc: "Warm earthy tones — boho and grounded.",          accent: "#b86040", bg: "#faf8f5", preview: ["#faf8f5", "#b86040", "#d4845a", "#2e1e10"] },
  { key: "crimson",   label: "Crimson",        desc: "Bold red — passionate and unforgettable.",         accent: "#a83030", bg: "#fff8f8", preview: ["#fff8f8", "#a83030", "#c84848", "#1e0808"] },
  { key: "noir",      label: "Classic Noir",   desc: "Black & white — the most timeless combination.",  accent: "#2a2a2a", bg: "#ffffff", preview: ["#ffffff", "#2a2a2a", "#666666", "#111111"] },
];

export function Theme() {
  const { slug } = useAuth();
  const toast = useToast();
  const [current, setCurrent] = useState<ThemeKey>("champagne");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi.content(slug).then(c => setCurrent(c.theme ?? "champagne")).catch(() => {});
  }, [slug]);

  async function save(key: ThemeKey) {
    setSaving(true);
    try {
      const content = await adminApi.content(slug);
      await adminApi.saveContent(slug, { ...content, theme: key });
      setCurrent(key);
      // Apply immediately in this tab
      document.documentElement.setAttribute("data-theme", key);
      toast("Theme updated — guests will see it on their next visit.");
    } catch (e) {
      toast(errorText(e), true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Site Theme"
        subtitle="Choose a colour palette for your wedding invitation site. Changes take effect immediately."
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {THEMES.map(th => {
          const active = current === th.key;
          return (
            <button
              key={th.key}
              type="button"
              disabled={saving}
              onClick={() => save(th.key)}
              className={`group relative overflow-hidden rounded-2xl border-2 text-left transition-all duration-200 hover:shadow-elegant
                ${active ? "border-accent shadow-elegant" : "border-border hover:border-accent/50"}`}
            >
              {/* Colour preview strip */}
              <div className="flex h-16 w-full overflow-hidden">
                {th.preview.map((c, i) => (
                  <div key={i} className="flex-1" style={{ background: c }} />
                ))}
              </div>

              {/* Info */}
              <div className="bg-card p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-foreground">{th.label}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground leading-relaxed">{th.desc}</p>
                  </div>
                  {/* Active indicator */}
                  {active && (
                    <span className="mt-0.5 shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold text-accent border border-accent/40">
                      Active
                    </span>
                  )}
                </div>
                {/* Accent swatch */}
                <div className="mt-3 flex items-center gap-2">
                  <div className="h-4 w-4 rounded-full border border-border" style={{ background: th.accent }} />
                  <span className="text-xs text-muted-foreground">Accent colour</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <Card title="Preview tip" className="mt-6 max-w-lg">
        <p className="text-sm text-muted-foreground">
          Click any theme above to apply it instantly. Open your wedding site in another tab to see the full effect on the guest view.
        </p>
        <a
          href={`/${slug}`}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
        >
          Open site in new tab →
        </a>
      </Card>
    </>
  );
}
