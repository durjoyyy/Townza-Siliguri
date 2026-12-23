"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { tipKinds, type TipKind } from "@/lib/cityTips";

export function TipForm({ initialKind, submissionsAvailable }: { initialKind: TipKind; submissionsAvailable: boolean }) {
  const router = useRouter();
  const [kind, setKind] = useState<TipKind>(initialKind);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const selected = tipKinds.find(option => option.id === kind) ?? tipKinds[0];

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!submissionsAvailable) {
      setError("Suggestions aren't being accepted yet. Nothing was sent or saved.");
      return;
    }
    const form = event.currentTarget;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/tips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, ...Object.fromEntries(new FormData(form)) }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || "We couldn't save that. Try again.");
      form.reset();
      setSent(true);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "We couldn't save that. Try again.");
    } finally {
      setBusy(false);
    }
  }

  if (sent) return <div className="tip-done" role="status">
    <h2>Got it, thank you!</h2>
    <p>We&apos;ll check the details with you before anything goes live.</p>
    <button type="button" className="tip-submit" onClick={() => setSent(false)}>Send another</button>
  </div>;

  return (
    <form className="tip-form" onSubmit={submit}>
      {!submissionsAvailable && <p className="empty-state" role="status">You can explore this form, but suggestions aren&apos;t being accepted yet. Nothing entered here will be sent or saved.</p>}
      <fieldset className="tip-kinds">
        <legend>I want to share</legend>
        {tipKinds.map(option => (
          <label key={option.id}>
            <input type="radio" name="kind-choice" value={option.id} checked={kind === option.id} onChange={() => setKind(option.id)} />
            <span>{option.label}</span>
          </label>
        ))}
      </fieldset>
      <label>{selected.prompt}<textarea name="what" required minLength={5} maxLength={500} rows={3} placeholder={selected.example} /></label>
      {kind !== "city" && <div className="tip-row">
        <label>Where?<input name="where" required maxLength={160} placeholder="Venue or area" /></label>
        {kind !== "place" && <label>When? (optional)<input name="when" maxLength={120} placeholder="Saturday, 6 pm" /></label>}
      </div>}
      <label>Your phone or email<input name="contact" required maxLength={160} autoComplete="email" /></label>
      <p className="today-note">Only used to check the details with you. Never shown on Townza.</p>
      {error && <p className="auth-error" role="alert">{error}</p>}
      <button className="tip-submit" type="submit" disabled={busy || !submissionsAvailable}>{busy ? "Sending…" : submissionsAvailable ? "Send it" : "Submissions unavailable"}</button>
    </form>
  );
}
