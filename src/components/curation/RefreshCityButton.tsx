"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { CurationCitySlug } from "@/config/curationCities";

type Props = {
  city: CurationCitySlug;
  providerLabel: string;
  providerError: string | null;
};

type RefreshResult = {
  error?: string;
  feedArticles?: number;
  curatedItems?: number;
  sourceErrors?: string[];
  modelRequested?: boolean;
  provider?: "groq" | "gemini";
};

export function RefreshCityButton({ city, providerLabel, providerError }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  async function refresh() {
    setLoading(true);
    setMessage("");
    setIsError(false);

    try {
      const response = await fetch("/api/local-curation/refresh", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ city }),
      });
      const result = await response.json() as RefreshResult;

      if (!response.ok) throw new Error(result.error || "Could not refresh city news.");
      if (typeof result.feedArticles !== "number" || typeof result.curatedItems !== "number"
        || typeof result.modelRequested !== "boolean" || (result.provider !== "groq" && result.provider !== "gemini")) {
        throw new Error("The city refresh returned an unexpected response.");
      }

      const count = result.curatedItems;
      const feedCount = result.feedArticles;
      const warnings = result.sourceErrors?.length
        ? ` Some feeds failed: ${result.sourceErrors.join(" ")}`
        : "";
      const requestStatus = result.modelRequested === true
        ? `${result.provider === "groq" ? "Groq" : "Gemini"} responded.`
        : "No model request was needed; no new eligible articles were found.";
      setMessage(`${requestStatus} Checked ${feedCount} recent articles; added ${count} ${count === 1 ? "story" : "stories"}.${warnings}`);
      router.refresh();
    } catch (error) {
      setIsError(true);
      setMessage(error instanceof Error ? error.message : "Could not refresh city news.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="curation-refresh">
      <p>Active provider: {providerLabel}</p>
      <button className="source-link" type="button" onClick={refresh} disabled={Boolean(providerError) || loading}>
        {loading ? "Refreshing…" : "Refresh this city"}
      </button>
      <p aria-live="polite" className={isError ? "curation-message curation-error" : "curation-message"}>
        {message || providerError || "Manual refresh only; a 3-hour cooldown helps limit API usage."}
      </p>
    </div>
  );
}
