"use client";

import { Search } from "lucide-react";
import { FilterForm, type FilterValues } from "./ui/FilterForm";

function Choice({ name, label, all, options, value }: { name: string; label: string; all: string; options: string[]; value?: string }) {
  return <label><span className="sr-only">{label}</span>
    <select name={name} defaultValue={value}>
      <option value="">{all}</option>
      {[...new Set([...options, ...(value ? [value] : [])])].sort().map(option => <option key={option}>{option}</option>)}
    </select>
  </label>;
}

export function DirectoryFilters({ path, options, areas, features, filters }: {
  path: string;
  options: string[];
  areas: string[];
  features: string[];
  filters: FilterValues;
}) {
  return <FilterForm path={path} values={filters}>
    <div className="filter-row">
      <label className="filter-search"><Search size={19} aria-hidden="true" /><span className="sr-only">Search places</span>
        <input type="search" name="q" defaultValue={filters.q} placeholder="Name, cuisine or area" />
      </label>
      <Choice name="category" label="Type" all="All types" options={options} value={filters.category} />
      {features.length > 0 && <Choice name="feature" label="Features" all="Any feature" options={features} value={filters.feature} />}
      <Choice name="area" label="Area" all="All areas" options={areas} value={filters.area} />
    </div>
  </FilterForm>;
}
