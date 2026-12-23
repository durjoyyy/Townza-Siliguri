"use client";

import { Search, SlidersHorizontal } from "lucide-react";
import type { CityEvent } from "@/types/content";
import { eventLocality } from "@/lib/eventFilters";
import { FilterForm, FilterSegment, type FilterValues } from "./ui/FilterForm";

const periods = [
  { id: "", label: "Upcoming" },
  { id: "today", label: "Today" },
  { id: "tomorrow", label: "Tomorrow" },
  { id: "weekend", label: "Weekend" },
  { id: "nextweek", label: "Next week" },
  { id: "past", label: "Past" },
];
const priceLabels: Record<string, string> = { free: "Free", paid: "Paid", unannounced: "Price not announced" };
const periodLabels: Record<string, string> = { ...Object.fromEntries(periods.map(period => [period.id, period.label])), week: "This week", month: "This month" };

function describe(name: string, value: string) {
  if (name === "when") return periodLabels[value] ?? value;
  if (name === "price") return priceLabels[value] ?? value;
  if (name === "from") return `From ${value}`;
  if (name === "to") return `Until ${value}`;
  if (name === "q") return `“${value}”`;
  return value;
}

export function EventFilters({ events, filters }: { events: CityEvent[]; filters: FilterValues }) {
  const categories = [...new Set([...events.map(event => event.category), ...(filters.category ? [filters.category] : [])])].sort();
  const areas = [...new Set([...events.map(eventLocality), ...(filters.area ? [filters.area] : [])])].sort();

  return <FilterForm path="/events" values={filters} describe={describe}>
    <FilterSegment name="when" label="When" options={periods} />
    <div className="filter-row">
      <label className="filter-search"><Search size={19} aria-hidden="true" /><span className="sr-only">Search events</span>
        <input type="search" name="q" defaultValue={filters.q} placeholder="Event, venue or organiser" />
      </label>
      <label className="event-filter-extra"><span className="sr-only">Type</span><select name="category" defaultValue={filters.category}><option value="">All types</option>{categories.map(value => <option key={value}>{value}</option>)}</select></label>
      <label className="event-filter-extra"><span className="sr-only">Price</span><select name="price" defaultValue={filters.price}><option value="">Any price</option>{Object.entries(priceLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
    </div>
    <details className="filter-more event-filter-extra" open={Boolean(filters.area || filters.from || filters.to) || undefined}>
      <summary><SlidersHorizontal size={17} aria-hidden="true" /> Area and dates</summary>
      <div className="filter-row">
        <label>Area<select name="area" defaultValue={filters.area}><option value="">All areas</option>{areas.map(value => <option key={value}>{value}</option>)}</select></label>
        <label>From<input type="date" name="from" defaultValue={filters.from} /></label>
        <label>To<input type="date" name="to" defaultValue={filters.to} /></label>
      </div>
    </details>
  </FilterForm>;
}
