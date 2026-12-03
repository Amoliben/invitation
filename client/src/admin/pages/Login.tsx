import { useState, type FormEvent } from "react";
import { useAuth } from "../auth";
import { Btn, errorText, Field, Input } from "../ui";

export function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login(email, password);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-secondary/30 px-4 font-sans">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <span className="font-display text-5xl font-medium text-accent">&amp;</span>
          <h1 className="mt-2 font-sans text-2xl font-semibold tracking-tight text-foreground">Admin Sign In</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">Sign in to manage your wedding site</p>
        </div>
        <form onSubmit={submit} className="space-y-5 rounded-2xl border border-border bg-card p-7 shadow-elegant">
          <Field label="Email address">
            <Input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="admin@example.com" />
          </Field>
          <Field label="Password">
            <Input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="••••••••" />
          </Field>
          {error && (
            <div className="flex items-center gap-2 rounded-lg border border-destructive/20 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive" role="alert">
              <span>⚠</span> {error}
            </div>
          )}
          <Btn type="submit" disabled={busy} className="w-full">
            {busy ? "Signing in…" : "Sign in"}
          </Btn>
        </form>
      </div>
    </main>
  );
}
