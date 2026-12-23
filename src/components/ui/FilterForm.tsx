"use client";

import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import { createContext, use, useEffect, useOptimistic, useRef, useTransition, type ReactNode } from "react";
import { Segmented, type SegmentOption } from "./Segmented";

export type FilterValues = Record<string, string>;

const FilterContext = createContext<{ current: FilterValues; set: (name: string, value: string) => void } | null>(null);

export function FilterSegment({ name, label, options }: { name: string; label: string; options: readonly SegmentOption<string>[] }) {
  const filters = use(FilterContext);
  return <Segmented label={label} options={options} value={filters?.current[name] ?? ""} onChange={value => filters?.set(name, value)} />;
}

/** Applies filters as they change, keeps the URL shareable and never steals focus while someone types. */
export function FilterForm({ path, values, describe, children }: {
  path: string;
  values: FilterValues;
  describe?: (name: string, value: string) => string;
  children: ReactNode;
}) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [pending, startTransition] = useTransition();
  const [current, setCurrent] = useOptimistic(values);
  const signature = JSON.stringify(values);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  // Fields are uncontrolled, so bring them back in line after Back, Forward or a removed filter.
  useEffect(() => {
    const latest = JSON.parse(signature) as FilterValues;
    for (const field of form.current?.elements ?? []) {
      if (!(field instanceof HTMLInputElement || field instanceof HTMLSelectElement) || !field.name) continue;
      if (field !== document.activeElement && field.value !== (latest[field.name] ?? "")) field.value = latest[field.name] ?? "";
    }
  }, [signature]);

  function go(next: FilterValues) {
    if (timer.current) clearTimeout(timer.current);
    const params = new URLSearchParams(Object.entries(next).filter(([, value]) => value));
    startTransition(() => {
      setCurrent(next);
      router.replace(`${path}${params.size ? `?${params}` : ""}`, { scroll: false });
    });
  }

  function read(): FilterValues {
    const next = { ...current };
    if (form.current) for (const [name, value] of new FormData(form.current)) if (typeof value === "string") next[name] = value.trim();
    return next;
  }

  function set(name: string, value: string) {
    const field = form.current?.elements.namedItem(name);
    if (field instanceof HTMLInputElement || field instanceof HTMLSelectElement) field.value = value;
    go({ ...read(), [name]: value });
  }

  function clear() {
    for (const name of Object.keys(current)) {
      const field = form.current?.elements.namedItem(name);
      if (field instanceof HTMLInputElement || field instanceof HTMLSelectElement) field.value = "";
    }
    go({});
  }

  const active = Object.entries(current).filter(([, value]) => value);
  return (
    <form className="filters" action={path} ref={form} aria-busy={pending}
      onSubmit={event => { event.preventDefault(); go(read()); }}
      onChange={event => {
        if (timer.current) clearTimeout(timer.current);
        const typing = event.target instanceof HTMLInputElement && event.target.type === "search";
        if (typing) timer.current = setTimeout(() => go(read()), 350);
        else go(read());
      }}>
      <FilterContext value={{ current, set }}>{children}</FilterContext>
      <noscript><button className="source-link" type="submit">Apply filters</button></noscript>
      {active.length > 0 && <div className="filter-chips" role="group" aria-label="Active filters">
        {active.map(([name, value]) => {
          const text = describe?.(name, value) ?? value;
          return <button key={name} type="button" aria-label={`Remove filter: ${text}`} onClick={() => set(name, "")}>{text} <X size={15} aria-hidden="true" /></button>;
        })}
        <button type="button" className="filter-clear" onClick={clear}>Clear all</button>
      </div>}
    </form>
  );
}
