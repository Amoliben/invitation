import { Camera, ExternalLink, Images, LayoutDashboard, LogOut, Moon, PenLine, Sun, UserCog, Users } from "lucide-react";
import { NavLink, Navigate, Route, Routes } from "react-router-dom";
import { cx } from "../lib/hooks";
import { usePrefs } from "../lib/prefs";
import { AuthProvider, useAuth } from "./auth";
import { Account } from "./pages/Account";
import { ContentEditor } from "./pages/ContentEditor";
import { Dashboard } from "./pages/Dashboard";
import { GuestUploads } from "./pages/GuestUploads";
import { MediaLibrary } from "./pages/MediaLibrary";
import { Rsvps } from "./pages/Rsvps";
import { ToastProvider } from "./ui";
import { PaymentGate } from "./PaymentGate";

function Shell() {
  const { email, ready, logout, slug, subscriptionRequired, tokenValue } = useAuth();
  const { theme, setTheme } = usePrefs();
  if (!ready) return null;
  if (!email) {
    // Redirect to unified login page
    window.location.replace(`/login?from=${slug}`);
    return null;
  }
  // Payment gate — show before the full admin shell
  if (subscriptionRequired) return <PaymentGate slug={slug} token={tokenValue} />;

  const base = `/${slug}/admin`;

  const nav = [
    { to: base, label: "Dashboard", short: "Home", icon: LayoutDashboard, end: true },
    { to: `${base}/content`, label: "Site content", short: "Content", icon: PenLine },
    { to: `${base}/media`, label: "Media library", short: "Media", icon: Images },
    { to: `${base}/rsvps`, label: "RSVPs & wishes", short: "RSVPs", icon: Users },
    { to: `${base}/guest-uploads`, label: "Guest uploads", short: "Uploads", icon: Camera },
    { to: `${base}/account`, label: "Account", short: "Account", icon: UserCog },
  ];

  const headerBtn = "inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground sm:min-h-9";

  return (
    <div className="min-h-dvh bg-secondary/30 font-sans text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background/98 pt-[env(safe-area-inset-top)] shadow-sm backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-2 sm:gap-3 sm:py-3">
          <div className="mr-auto flex items-center gap-2">
            <span className="font-display text-xl font-semibold text-primary">Wedding</span>
            <span className="font-display text-2xl text-accent">&amp;</span>
            <span className="text-sm font-medium text-muted-foreground">Admin Panel</span>
          </div>
          <a href={`/${slug}`} target="_blank" rel="noreferrer" className={headerBtn} aria-label="View site (opens in a new tab)">
            <ExternalLink size={18} aria-hidden="true" />
            <span className="hidden sm:inline">View Site</span>
          </a>
          <button type="button" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} className={headerBtn} aria-label="Toggle dark mode">
            {theme === "dark" ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
          </button>
          <span className="hidden rounded-lg bg-secondary px-3 py-1.5 text-sm font-medium text-foreground md:inline">{email}</span>
          <button type="button" onClick={logout} className={cx(headerBtn, "text-primary hover:text-primary")} aria-label="Sign out">
            <LogOut size={18} aria-hidden="true" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
        {/* Tablet & desktop: tabs under the header */}
        <nav className="mx-auto hidden max-w-7xl gap-1.5 overflow-x-auto px-4 pb-2 sm:flex" aria-label="Admin">
          {nav.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) =>
                cx(
                  "flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-colors",
                  isActive ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )
              }
            >
              <n.icon size={16} aria-hidden="true" />
              {n.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-6 sm:py-10">
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="content" element={<ContentEditor />} />
          <Route path="media" element={<MediaLibrary />} />
          <Route path="rsvps" element={<Rsvps />} />
          <Route path="guest-uploads" element={<GuestUploads />} />
          <Route path="account" element={<Account />} />
          <Route path="*" element={<Navigate to={base} replace />} />
        </Routes>
      </main>

      {/* Phones: bottom tab bar, every page one thumb-tap away */}
      <nav
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-6 border-t border-border bg-background/98 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_12px_rgba(0,0,0,0.05)] backdrop-blur sm:hidden"
        aria-label="Admin"
      >
        {nav.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.end}
            aria-label={n.label}
            className={({ isActive }) =>
              cx("flex min-h-14 flex-col items-center justify-center gap-1 text-xs font-medium transition-colors", isActive ? "text-accent" : "text-muted-foreground")
            }
          >
            <n.icon size={20} aria-hidden="true" />
            <span aria-hidden="true">{n.short}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

export default function AdminApp() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Shell />
      </ToastProvider>
    </AuthProvider>
  );
}
