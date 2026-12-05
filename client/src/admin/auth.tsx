import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useParams } from "react-router-dom";
import { adminApi, setUnauthorizedHandler, tokenStore, ApiError } from "../lib/api";

interface Auth {
  email: string | null;
  ready: boolean;
  slug: string;
  subscriptionRequired: boolean;
  tokenValue: string;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  replaceToken: (token: string) => void;
  setSubscriptionPaid: () => void;
}

const AuthContext = createContext<Auth | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { slug = "" } = useParams<{ slug: string }>();
  const [email, setEmail] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [subscriptionRequired, setSubscriptionRequired] = useState(false);

  const logout = useCallback(() => {
    tokenStore.set(null);
    setEmail(null);
    setSubscriptionRequired(false);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    if (!tokenStore.get()) { setReady(true); return; }

    let attempts = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const check = () => {
      adminApi
        .me(slug)
        .then((u) => {
          setEmail(u.email);
          setSubscriptionRequired(false);
          setReady(true);
        })
        .catch((e) => {
          if (e instanceof ApiError && e.status === 402) {
            // Payment may have just completed via Chapa callback/webhook —
            // poll the status a few times before showing the payment gate.
            if (attempts < 5) {
              attempts++;
              timer = setTimeout(async () => {
                try {
                  const r = await fetch(`/api/${slug}/pay/status`);
                  const s = await r.json();
                  if (s.status === "paid") { check(); return; }
                } catch { /* ignore */ }
                timer = setTimeout(check, 1500);
              }, 1500);
              return;
            }
            setEmail("pending");
            setSubscriptionRequired(true);
            setReady(true);
          } else {
            tokenStore.set(null);
            setReady(true);
          }
        });
    };

    check();
    return () => clearTimeout(timer);
  }, [logout, slug]);

  const login = useCallback(async (e: string, p: string) => {
    try {
      const r = await adminApi.login(slug, e, p);
      tokenStore.set(r.token);
      setEmail(r.user.email);
      setSubscriptionRequired(false);
    } catch (err) {
      if (err instanceof ApiError && err.status === 402) {
        setEmail("pending");
        setSubscriptionRequired(true);
        return;
      }
      throw err;
    }
  }, [slug]);

  const replaceToken = useCallback((t: string) => tokenStore.set(t), []);
  const setSubscriptionPaid = useCallback(() => setSubscriptionRequired(false), []);

  const value = useMemo(() => ({
    email,
    ready,
    slug,
    subscriptionRequired,
    tokenValue: tokenStore.get() ?? "",
    login,
    logout,
    replaceToken,
    setSubscriptionPaid,
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [email, ready, slug, subscriptionRequired, login, logout, replaceToken, setSubscriptionPaid]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth outside AuthProvider");
  return ctx;
}
