"use client";

import { Heart } from "lucide-react";
import { useState } from "react";
import { sameItem, toggleSaved, usePersonalisation, type ItemRef } from "@/lib/personalisation";

export function SaveButton({ item, title }: { item: ItemRef; title: string }) {
  const { saved, error } = usePersonalisation();
  const [feedback, setFeedback] = useState("");
  const [failed, setFailed] = useState(false);
  const active = saved.some(entry => sameItem(entry, item));
  return (
    <span className="save-control">
      <button type="button" className="save-button" aria-label={`${active ? "Remove" : "Save"} ${title}${active ? " from saved items" : ""}`}
        aria-pressed={active} onClick={() => {
          const success = toggleSaved(item);
          setFailed(!success);
          setFeedback(success ? (active ? "Removed from saved" : "Saved") : "");
        }}>
        <Heart size={19} fill={active ? "currentColor" : "none"} aria-hidden="true" />
      </button>
      <span className="sr-only" aria-live="polite">{feedback && `${title}: ${feedback}`}</span>
      {failed && error && <span className="save-error" role="alert">{error}</span>}
    </span>
  );
}
