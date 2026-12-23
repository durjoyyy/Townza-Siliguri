"use client";

import { useLayoutEffect, useRef } from "react";

export type SegmentOption<T extends string> = { id: T; label: string; count?: number };

/** Single-choice buttons with a highlight that slides to the selected option. */
export function Segmented<T extends string>({ label, options, value, onChange }: {
  label: string;
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const group = root.current;
    const highlight = thumb.current;
    if (!group || !highlight) return;
    const place = () => {
      const selected = group.querySelector<HTMLElement>('[aria-pressed="true"]');
      highlight.hidden = !selected;
      if (!selected) return;
      highlight.style.width = `${selected.offsetWidth}px`;
      highlight.style.height = `${selected.offsetHeight}px`;
      highlight.style.translate = `${selected.offsetLeft}px ${selected.offsetTop}px`;
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(group);
    return () => observer.disconnect();
  }, [value, options]);

  return (
    <div className="segmented" role="group" aria-label={label} ref={root}>
      <span className="segmented-thumb" ref={thumb} hidden aria-hidden="true" />
      {options.map(option => (
        <button key={option.id} type="button" aria-pressed={option.id === value} onClick={() => onChange(option.id)}>
          {option.label}{option.count !== undefined && <span>{option.count}</span>}
        </button>
      ))}
    </div>
  );
}
