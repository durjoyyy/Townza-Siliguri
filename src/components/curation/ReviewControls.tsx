"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { CurationCitySlug } from "@/config/curationCities";

type Props = {
  city: CurationCitySlug;
  id: string;
  status: "pending" | "approved" | "rejected";
};

export function ReviewControls({ city, id, status }: Props) {
  const router = useRouter();
  const [confirmed, setConfirmed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function review(decision: "approved" | "rejected" | "pending") {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/local-curation/review", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ city, id, decision, confirmed }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || "Could not save the review.");
      router.refresh();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not save the review.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="curation-review-controls">
      {status === "pending" ? (
        <>
          <label>
            <input type="checkbox" checked={confirmed} onChange={event => setConfirmed(event.target.checked)} />
            I checked the original article and confirmed the summary, date, and city.
          </label>
          <div className="curation-review-actions">
            <button type="button" className="source-link" disabled={!confirmed || loading} onClick={() => review("approved")}>
              Approve story
            </button>
            <button type="button" className="curation-secondary-button" disabled={loading} onClick={() => review("rejected")}>
              Reject
            </button>
          </div>
        </>
      ) : (
        <button type="button" className="curation-secondary-button" disabled={loading} onClick={() => review("pending")}>
          Return to review
        </button>
      )}
      {error && <p className="curation-error" role="alert">{error}</p>}
    </div>
  );
}
