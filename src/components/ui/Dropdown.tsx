"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** A native disclosure that also closes on outside click, Escape, focus leaving, or following a link. */
export function Dropdown({ className, label, summary, children }: {
  className: string;
  label: string;
  summary: ReactNode;
  children: ReactNode;
}) {
  const root = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const closeOutside = (event: Event) => {
      const details = root.current;
      if (details?.open && event.target instanceof Node && !details.contains(event.target)) details.open = false;
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      const details = root.current;
      if (event.key !== "Escape" || !details?.open) return;
      details.open = false;
      details.querySelector("summary")?.focus();
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  return (
    <details className={`dropdown ${className}`} ref={root}>
      <summary aria-label={label}>{summary}</summary>
      <div className="dropdown-panel" onClick={event => {
        if (event.target instanceof Element && event.target.closest("a") && root.current) root.current.open = false;
      }}>{children}</div>
    </details>
  );
}
