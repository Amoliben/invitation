import { useState, type FormEvent } from "react";
import { adminApi } from "../../lib/api";
import { useAuth } from "../auth";
import { Btn, Card, errorText, Field, Input, PageHeader, useToast } from "../ui";

export function Account() {
  const { email, replaceToken } = useAuth();
  const toast = useToast();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirmNext, setConfirmNext] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (next !== confirmNext) return toast("New passwords don't match.", true);
    setBusy(true);
    try {
      const r = await adminApi.changePassword(current, next);
      replaceToken(r.token);
      setCurrent("");
      setNext("");
      setConfirmNext("");
      toast("Password changed. Other devices were signed out.");
    } catch (err) {
      toast(errorText(err), true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader title="Account" subtitle={`Signed in as ${email}`} />
      <Card title="Change password" className="max-w-md">
        <form onSubmit={submit} className="space-y-3">
          <Field label="Current password">
            <Input type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} required />
          </Field>
          <Field label="New password" hint="At least 8 characters.">
            <Input type="password" autoComplete="new-password" minLength={8} value={next} onChange={(e) => setNext(e.target.value)} required />
          </Field>
          <Field label="Repeat new password">
            <Input type="password" autoComplete="new-password" value={confirmNext} onChange={(e) => setConfirmNext(e.target.value)} required />
          </Field>
          <Btn type="submit" disabled={busy}>{busy ? "Saving…" : "Change password"}</Btn>
        </form>
      </Card>
    </>
  );
}
