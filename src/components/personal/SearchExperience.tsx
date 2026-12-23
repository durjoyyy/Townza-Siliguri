"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";
import { searchCatalog } from "@/lib/discovery";
import { siteConfig } from "@/config/site";
import { addSearch, clearSearches, usePersonalisation } from "@/lib/personalisation";
import { PersonalCard } from "./PersonalCard";
import { Segmented } from "../ui/Segmented";

export function SearchBox({ initial = "" }: { initial?: string }) {
  const [query, setQuery] = useState(initial);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [now] = useState(() => new Date());
  const suggestionId = useId();
  const { searches } = usePersonalisation();
  const router = useRouter();
  const suggestions = query.trim() ? searchCatalog(query, now).slice(0, 5).map(item => ({ label: item.title, detail: item.label, href: item.href })) :
    searches.map(text => ({ label: text, detail: "Recent search", href: `/search?q=${encodeURIComponent(text)}` }));
  const submit = (value: string) => {
    addSearch(value);
    setOpen(false);
    router.push(`/search?q=${encodeURIComponent(value.trim())}`);
  };
  return <div className="search-wrap" onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget)) { setOpen(false); setActive(-1); }
  }}>
    <form className="city-search" action="/search" role="search" onSubmit={event => {
      event.preventDefault();
      if (active >= 0 && open && suggestions[active]) {
        addSearch(query || suggestions[active].label);
        setOpen(false);
        router.push(suggestions[active].href);
      } else submit(query);
    }}>
      <label>
        <Search size={20} aria-hidden="true" />
        <input type="search" name="q" aria-label="Search Townza" placeholder="Places, events, news"
          autoComplete="off" value={query} onFocus={() => setOpen(true)} onChange={event => { setQuery(event.target.value); setActive(-1); setOpen(true); }}
          role="combobox" aria-expanded={open && suggestions.length > 0} aria-controls={`${suggestionId}-list`}
          aria-activedescendant={active >= 0 && open && suggestions[active] ? `${suggestionId}-${active}` : undefined}
          onKeyDown={event => {
            if (event.key === "Escape") { setOpen(false); setActive(-1); }
            if (event.key === "ArrowDown" && suggestions.length) { event.preventDefault(); setOpen(true); setActive(Math.min(active + 1, suggestions.length - 1)); }
            if (event.key === "ArrowUp" && suggestions.length) { event.preventDefault(); setActive(Math.max(active - 1, 0)); }
          }} />
      </label>
      <button type="submit">Search <ArrowRight size={17} aria-hidden="true" /></button>
    </form>
    {open && suggestions.length > 0 && <div className="suggestions">
      <div id={`${suggestionId}-list`} role="listbox" aria-label="Search suggestions">
      {suggestions.map((item, index) => <Link key={`${item.href}-${index}`} id={`${suggestionId}-${index}`} role="option" aria-selected={active === index} href={item.href}
        onMouseDown={event => event.preventDefault()} onClick={() => { addSearch(query || item.label); setOpen(false); }}>{item.label}<span>{item.detail}</span></Link>)}
      </div>
      {!query.trim() && <button className="text-link" type="button" onClick={clearSearches}>Clear search history</button>}
    </div>}
  </div>;
}

const filters = ["All", "Restaurants", "Pubs", "Events", "News", "Offers"] as const;
const filterOptions = filters.filter(label => label !== "Offers" || siteConfig.showDemoOffers).map(label => ({ id: label, label }));
export function SearchResults({ initial }: { initial: string }) {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [now] = useState(() => new Date());
  const results = searchCatalog(initial, now).filter(item => filter === "All" || item.label === filter || (filter === "Offers" && item.type === "offer"));
  return <section className="section container">
    <SearchBox key={initial} initial={initial} />
    <div className="search-filters"><Segmented label="Search in" options={filterOptions} value={filter} onChange={setFilter} /></div>
    {initial ? <><h2>Results for “{initial}”</h2><p aria-live="polite">{results.length} {results.length === 1 ? "result" : "results"}</p>
      {results.length ? Object.entries(Object.groupBy(results, item => item.label)).map(([label, items]) =>
        <div className="recent-section" key={label}><h3>{label}</h3><div className="news-grid">{items?.map(item => <PersonalCard key={item.id} item={item} />)}</div></div>)
        : <p className="empty-state">No matches. Try a different name or category.</p>}</> :
      <p className="empty-state">Search for places, events and news around Siliguri.</p>}
  </section>;
}
