import { Camera, ChevronRight, ExternalLink, Images, LayoutDashboard, LogOut, Moon, Palette, PenLine, Sun, UserCog, Users, Menu, X } from "lucide-react";
import { useState } from "react";
import { NavLink, Navigate, Route, Routes } from "react-router-dom";
import { cx } from "../lib/hooks";
import { usePrefs } from "../lib/prefs";
import { AuthProvider, useAuth } from "./auth";
import { tokenStore } from "../lib/api";
import { ContentEditor } from "./pages/ContentEditor";
import { Dashboard } from "./pages/Dashboard";
import { GuestUploads } from "./pages/GuestUploads";
import { MediaLibrary } from "./pages/MediaLibrary";
import { Rsvps } from "./pages/Rsvps";
import { Theme } from "./pages/Theme";
import { ToastProvider } from "./ui";
import { Account } from "./pages/Account";
import { PaymentGate } from "./PaymentGate";

const NAV_ITEMS = [
  { path: "", label: "Dashboard", icon: LayoutDashboard, end: true },
  { path: "/content", label: "Site content", icon: PenLine },
  { path: "/theme", label: "Theme", icon: Palette },
  { path: "/media", label: "Media library", icon: Images },
  { path: "/rsvps", label: "RSVPs & wishes", icon: Users },
  { path: "/guest-uploads", label: "Guest uploads", icon: Camera },
  { path: "/account", label: "Account", icon: UserCog },
];

function Sidebar({ base, slug, email, onClose }: { base: string; slug: string; email: string; onClose?: () => void }) {
  const { logout } = useAuth();
  const { theme, setTheme } = usePrefs();

  return (
    <aside className="flex h-full w-64 flex-col border-r border-border bg-background">
      {/* Logo */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-border">
        <div>
          <span className="font-display text-lg font-semibold text-primary">Wedding</span>
          <span className="font-display text-xl text-accent mx-1">&amp;</span>
          <span className="text-xs text-muted-foreground">Admin</span>
        </div>
        {onClose && (
          <button onClick={onClose} className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary">
            <X size={18} />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.map(item => (
          <NavLink
            key={item.path}
            to={`${base}${item.path}`}
            end={item.end}
            onClick={onClose}
            className={({ isActive }) => cx(
              "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
              isActive
                ? "bg-accent/10 text-accent"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            )}
          >
            {({ isActive }) => (
              <>
                <item.icon size={18} className={cx("shrink-0 transition-colors", isActive ? "text-accent" : "text-muted-foreground group-hover:text-foreground")} />
                <span className="flex-1">{item.label}</span>
                {isActive && <ChevronRight size={14} className="text-accent/60" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom: view site + user */}
      <div className="border-t border-border px-3 py-4 space-y-1">
        <a
          href={`/${slug}`}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition hover:bg-secondary hover:text-foreground"
        >
          <ExternalLink size={18} className="shrink-0" />
          <span>View site</span>
        </a>
        <button
          type="button"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition hover:bg-secondary hover:text-foreground"
        >
          {theme === "dark" ? <Sun size={18} className="shrink-0" /> : <Moon size={18} className="shrink-0" />}
          <span>{theme === "dark" ? "Light mode" : "Dark mode"}</span>
        </button>

        {/* User card */}
        <div className="mt-2 rounded-xl bg-secondary/50 px-3 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent/20 text-sm font-semibold text-accent">
              {email.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-foreground">{email}</p>
              <p className="text-xs text-muted-foreground">/{slug}</p>
            </div>
            <button
              type="button"
              onClick={logout}
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-background hover:text-destructive transition"
              aria-label="Sign out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}

function Shell() {
  const { email, ready, slug, subscriptionRequired, tokenValue } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!ready) return null;
  if (!email) {
    window.location.replace(`/login?from=${slug}`);
    return null;
  }
  if (subscriptionRequired) return <PaymentGate slug={slug} token={tokenStore.get() ?? tokenValue} />;

  const base = `/${slug}/admin`;

  return (
    <div className="flex h-dvh bg-secondary/20 font-sans text-foreground overflow-hidden">

      {/* Desktop sidebar */}
      <div className="hidden lg:flex lg:shrink-0">
        <Sidebar base={base} slug={slug} email={email} />
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
          <div className="relative flex h-full">
            <Sidebar base={base} slug={slug} email={email} onClose={() => setSidebarOpen(false)} />
          </div>
        </div>
      )}

      {/* Main content area */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">

        {/* Mobile top bar */}
        <header className="flex items-center gap-3 border-b border-border bg-background/98 px-4 py-3 lg:hidden backdrop-blur">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg p-2 text-muted-foreground hover:bg-secondary"
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>
          <span className="font-display text-lg font-semibold text-primary">Wedding</span>
          <span className="font-display text-xl text-accent">&amp;</span>
          <span className="ml-auto text-xs text-muted-foreground truncate max-w-32">{email}</span>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto px-4 py-6 lg:px-8 lg:py-8 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
          <Routes>
            <Route index element={<Dashboard />} />
            <Route path="content" element={<ContentEditor />} />
            <Route path="theme" element={<Theme />} />
            <Route path="media" element={<MediaLibrary />} />
            <Route path="rsvps" element={<Rsvps />} />
            <Route path="guest-uploads" element={<GuestUploads />} />
            <Route path="account" element={<Account />} />
            <Route path="*" element={<Navigate to={base} replace />} />
          </Routes>
        </main>

        {/* Mobile bottom tab bar — show 6 most used items */}
        <nav
          className="lg:hidden grid grid-cols-6 border-t border-border bg-background/98 pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_8px_rgba(0,0,0,0.06)] backdrop-blur"
          aria-label="Admin navigation"
        >
          {NAV_ITEMS.filter(i => i.path !== "/theme").map(item => (
            <NavLink
              key={item.path}
              to={`${base}${item.path}`}
              end={item.end}
              aria-label={item.label}
              className={({ isActive }) => cx(
                "flex min-h-14 flex-col items-center justify-center gap-1 text-xs font-medium transition-colors",
                isActive ? "text-accent" : "text-muted-foreground"
              )}
            >
              <item.icon size={20} />
              <span className="text-[10px]">{item.label.split(" ")[0]}</span>
            </NavLink>
          ))}
        </nav>
      </div>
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
