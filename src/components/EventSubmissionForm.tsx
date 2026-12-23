"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { eventSubmissionCategories, type EventSubmissionInput } from "@/lib/eventSubmission";

const draftKey = "townza-event-submission-draft-v1";
const blankDraft: EventSubmissionInput = {
  title: "", description: "", category: "", venue: "", address: "",
  startDate: "", endDate: "", organizer: "", priceLabel: "", sourceUrl: "", ticketUrl: "",
};

export function EventSubmissionForm() {
  const [draft, setDraft] = useState(blankDraft);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [needsLogin, setNeedsLogin] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = sessionStorage.getItem(draftKey);
        if (saved) {
          const parsed: unknown = JSON.parse(saved);
          if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) {
            const values = parsed as Record<string, unknown>;
            const restored = { ...blankDraft };
            for (const field of Object.keys(restored) as (keyof EventSubmissionInput)[]) {
              if (typeof values[field] === "string") restored[field] = values[field];
            }
            setDraft(restored);
          }
        }
      } catch (error) {
        console.error("Could not restore event submission draft", error);
        setMessage("This browser could not restore your saved draft.");
      }
      setReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  function update(field: keyof EventSubmissionInput, value: string) {
    const next = { ...draft, [field]: value };
    setDraft(next);
    setMessage("");
    setNeedsLogin(false);
    try {
      sessionStorage.setItem(draftKey, JSON.stringify(next));
    } catch (error) {
      console.error("Could not save event submission draft", error);
      setMessage("Draft saving is unavailable in this browser. Keep a separate copy before continuing.");
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setNeedsLogin(false);
    try {
      const response = await fetch("/api/events/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      const result = await response.json() as { error?: string; message?: string };
      if (response.status === 401) {
        setNeedsLogin(true);
        setMessage("Sign in to submit this event. Your draft will be kept in this browser.");
      } else if (!response.ok) {
        setMessage(result.error || "We could not save this submission. Please try again.");
      } else {
        sessionStorage.removeItem(draftKey);
        setDraft(blankDraft);
        setMessage(result.message || "Your event was submitted for review.");
      }
    } catch (error) {
      console.error("Could not send event submission", error);
      setMessage("We could not reach the submission service. Your draft is still saved in this browser.");
    } finally {
      setBusy(false);
    }
  }

  return <form className="event-submission-form" onSubmit={submit}>
    <fieldset disabled={!ready || busy}>
    <label>Event name<input required minLength={3} maxLength={120} name="title" value={draft.title} onChange={event => update("title", event.target.value)} /></label>
    <label>Description<textarea required minLength={20} maxLength={2000} name="description" rows={5} value={draft.description} onChange={event => update("description", event.target.value)} /></label>
    <label>Category<select required name="category" value={draft.category} onChange={event => update("category", event.target.value)}><option value="">Choose a category</option>{eventSubmissionCategories.map(category => <option key={category}>{category}</option>)}</select></label>
    <label>Venue<input required maxLength={120} name="venue" value={draft.venue} onChange={event => update("venue", event.target.value)} /></label>
    <label>Address<input required maxLength={250} name="address" value={draft.address} onChange={event => update("address", event.target.value)} /></label>
    <div className="event-submission-dates">
      <label>Start date<input required type="date" name="startDate" value={draft.startDate} onChange={event => update("startDate", event.target.value)} /></label>
      <label>End date<input required type="date" name="endDate" min={draft.startDate || undefined} value={draft.endDate} onChange={event => update("endDate", event.target.value)} /></label>
    </div>
    <label>Organiser (optional)<input maxLength={120} name="organizer" value={draft.organizer} onChange={event => update("organizer", event.target.value)} /></label>
    <label>Price or entry details (optional)<input maxLength={120} name="priceLabel" value={draft.priceLabel} onChange={event => update("priceLabel", event.target.value)} /></label>
    <label>Event or organiser source URL<input required type="url" maxLength={500} name="sourceUrl" placeholder="https://" value={draft.sourceUrl} onChange={event => update("sourceUrl", event.target.value)} /></label>
    <label>Ticket URL (optional)<input type="url" maxLength={500} name="ticketUrl" placeholder="https://" value={draft.ticketUrl} onChange={event => update("ticketUrl", event.target.value)} /></label>
    <p>Anyone can fill in this form. Signing in is required to submit; your draft stays in this browser session. Submissions stay private until reviewed.</p>
    <button className="source-link" type="submit">{busy ? "Submitting..." : "Submit for review"}</button>
    </fieldset>
    {message && <p className="submission-message" role="status">{message}</p>}
    {needsLogin && <Link className="text-link" href="/login?next=%2Fevents%2Fsubmit">Sign in to continue</Link>}
  </form>;
}
