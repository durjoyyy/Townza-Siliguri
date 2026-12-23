"use client";

import { useState } from "react";

export function ShareEventButton({ title, url }: { title: string; url: string }) {
  const [message, setMessage] = useState("");

  async function share() {
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        setMessage("Event shared.");
      } else {
        await navigator.clipboard.writeText(url);
        setMessage("Event link copied.");
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      console.error("Could not share event link", error);
      setMessage("Sharing is unavailable. Copy the page address to share this event.");
    }
  }

  return <div>
    <button className="text-link" type="button" onClick={share}>Share event</button>
    {message && <span role="status" className="share-message">{message}</span>}
  </div>;
}
