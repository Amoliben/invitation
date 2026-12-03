import { useState, type FormEvent } from "react";
import { adminApi } from "../../lib/api";
import { useAuth } from "../auth";
import { Btn, Card, errorText, Field, Input, PageHeader, useToast } from "../ui";

export function Account() {
  const { email, replaceToken, slug } = useAuth();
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
      const r = await adminApi.changePassword(slug, current, next);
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
      <PageHeader title="Account Settings" subtitle={`Signed in as ${email}`} />
      <Card title="Change Password" className="max-w-lg">
        <form onSubmit={submit} className="space-y-4">
          <Field label="Current password">
            <Input type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} required placeholder="Enter current password" />
          </Field>
          <Field label="New password" hint="Must be at least 8 characters long.">
            <Input type="password" autoComplete="new-password" minLength={8} value={next} onChange={(e) => setNext(e.target.value)} required placeholder="Enter new password" />
          </Field>
          <Field label="Confirm new password">
            <Input type="password" autoComplete="new-password" value={confirmNext} onChange={(e) => setConfirmNext(e.target.value)} required placeholder="Repeat new password" />
          </Field>
          <div className="flex gap-2 border-t border-border pt-4">
            <Btn type="submit" disabled={busy}>{busy ? "Updating…" : "Change password"}</Btn>
            <Btn type="button" variant="secondary" disabled={busy} onClick={() => { setCurrent(""); setNext(""); setConfirmNext(""); }}>Cancel</Btn>
          </div>
        </form>
      </Card>
    </>
  );
}
