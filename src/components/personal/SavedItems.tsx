"use client";

import Link from "next/link";
import { useState } from "react";
import { getCatalog } from "@/lib/discovery";
import { sameItem, usePersonalisation } from "@/lib/personalisation";
import { PersonalCard } from "./PersonalCard";
import { Segmented } from "../ui/Segmented";

const tabs = [{ id: "all", label: "All" }, { id: "place", label: "Places" }, { id: "event", label: "Events" }, { id: "news", label: "News" }] as const;
export function SavedItems() {
  const { saved, error } = usePersonalisation();
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("all");
  const catalog = getCatalog();
  const items = saved.filter(ref => tab === "all" || ref.type === tab)
    .map(ref => catalog.find(item => sameItem(item, ref))).filter(item => item !== undefined);
  return <section className="section container">
    <div className="search-filters"><Segmented label="Saved items to show" options={tabs} value={tab} onChange={setTab} /></div>
    {items.length ? <div className="news-grid">{items.map(item => <PersonalCard key={`${item.type}-${item.id}`} item={item} />)}</div> :
      <div className="empty-state"><h2>Nothing saved here yet</h2><p>Tap the heart on an event or place and it&apos;ll wait for you here.</p><Link className="source-link" href="/events">Find something</Link></div>}
    {error && <p role="alert">{error}</p>}
  </section>;
}
