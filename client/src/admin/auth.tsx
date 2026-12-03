import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useParams } from "react-router-dom";
import { adminApi, setUnauthorizedHandler, tokenStore } from "../lib/api";

interface Auth {
  email: string | null;
  ready: boolean;
  slug: string;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  replaceToken: (token: string) => void;
}

const AuthContext = createContext<Auth | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { slug = "" } = useParams<{ slug: string }>();
  const [email, setEmail] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  const logout = useCallback(() => {
    tokenStore.set(null);
    setEmail(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    if (!tokenStore.get()) {
      setReady(true);
      return;
    }
    adminApi
      .me(slug)
      .then((u) => setEmail(u.email))
      .catch(() => tokenStore.set(null))
      .finally(() => setReady(true));
  }, [logout, slug]);

  const login = useCallback(async (e: string, p: string) => {
    const r = await adminApi.login(slug, e, p);
    tokenStore.set(r.token);
    setEmail(r.user.email);
  }, [slug]);

  const replaceToken = useCallback((t: string) => tokenStore.set(t), []);

  const value = useMemo(() => ({ email, ready, slug, login, logout, replaceToken }), [email, ready, slug, login, logout, replaceToken]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth outside AuthProvider");
  return ctx;
}
