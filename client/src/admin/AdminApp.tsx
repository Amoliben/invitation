import { Camera, ExternalLink, Images, LayoutDashboard, LogOut, Moon, PenLine, Sun, UserCog, Users } from "lucide-react";
import { NavLink, Navigate, Route, Routes } from "react-router-dom";
import { cx } from "../lib/hooks";
import { usePrefs } from "../lib/prefs";
import { AuthProvider, useAuth } from "./auth";
import { Account } from "./pages/Account";
import { ContentEditor } from "./pages/ContentEditor";
import { Dashboard } from "./pages/Dashboard";
import { GuestUploads } from "./pages/GuestUploads";
import { Login } from "./pages/Login";
import { MediaLibrary } from "./pages/MediaLibrary";
import { Rsvps } from "./pages/Rsvps";
import { ToastProvider } from "./ui";

const nav = [
  { to: "/admin", label: "Dashboard", short: "Home", icon: LayoutDashboard, end: true },
  { to: "/admin/content", label: "Site content", short: "Content", icon: PenLine },
  { to: "/admin/media", label: "Media library", short: "Media", icon: Images },
  { to: "/admin/rsvps", label: "RSVPs & wishes", short: "RSVPs", icon: Users },
  { to: "/admin/guest-uploads", label: "Guest uploads", short: "Uploads", icon: Camera },
  { to: "/admin/account", label: "Account", short: "Account", icon: UserCog },
];

const headerBtn = "inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-lg px-2 text-sm text-muted-foreground transition-colors hover:text-foreground sm:min-h-9";

function Shell() {
  const { email, ready, logout } = useAuth();
  const { theme, setTheme } = usePrefs();
  if (!ready) return null;
  if (!email) return <Login />;

  return (
    <div className="min-h-dvh bg-secondary/40 font-sans text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-1 px-4 py-1.5 sm:gap-3 sm:py-3">
          <span className="mr-auto font-display text-xl font-semibold text-primary">
            Wedding <span className="font-script text-accent">admin</span>
          </span>
          <a href="/" target="_blank" rel="noreferrer" className={headerBtn} aria-label="View site (opens in a new tab)">
            <ExternalLink size={18} aria-hidden="true" />
            <span className="hidden sm:inline">View site</span>
          </a>
          <button type="button" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} className={headerBtn} aria-label="Toggle dark mode">
            {theme === "dark" ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
          </button>
          <span className="hidden px-2 text-sm text-muted-foreground md:inline">{email}</span>
          <button type="button" onClick={logout} className={cx(headerBtn, "font-medium text-primary")} aria-label="Sign out">
            <LogOut size={18} aria-hidden="true" />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
        {/* Tablet & desktop: tabs under the header */}
        <nav className="mx-auto hidden max-w-7xl gap-1 overflow-x-auto px-4 pb-2 sm:flex" aria-label="Admin">
          {nav.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) =>
                cx("whitespace-nowrap rounded-lg px-3 py-1.5 text-sm transition-colors", isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary hover:text-foreground")
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-5 sm:py-8">
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="content" element={<ContentEditor />} />
          <Route path="media" element={<MediaLibrary />} />
          <Route path="rsvps" element={<Rsvps />} />
          <Route path="guest-uploads" element={<GuestUploads />} />
          <Route path="account" element={<Account />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </main>

      {/* Phones: bottom tab bar, every page one thumb-tap away */}
      <nav
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-6 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden"
        aria-label="Admin"
      >
        {nav.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.end}
            aria-label={n.label}
            className={({ isActive }) =>
              cx("flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs transition-colors", isActive ? "font-semibold text-accent" : "text-muted-foreground")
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
