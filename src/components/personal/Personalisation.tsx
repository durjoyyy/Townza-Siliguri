"use client";

import Link from "next/link";
import { useState } from "react";
import { businesses } from "@/data/businesses";
import { getCatalog, interestGroups, recommend } from "@/lib/discovery";
import { clearAllPersonalData, clearRecentlyViewed, clearSaved, sameItem, setPreferences, skipPreferences, usePersonalisation } from "@/lib/personalisation";
import { PersonalCard } from "./PersonalCard";

const allInterests = Object.values(interestGroups).flat();
const areas = [...new Set(businesses.map(place => place.area))].sort();

export function InterestForm({ close }: { close?: () => void }) {
  const data = usePersonalisation();
  const [selected, setSelected] = useState(data.interests);
  const [area, setArea] = useState(data.area);
  return (
    <div className="personal-panel">
      <h2>Let&apos;s make Townza yours.</h2>
      <p>What do you enjoy discovering around your city?</p>
      {Object.entries(interestGroups).map(([group, interests]) => (
        <fieldset key={group} className="interest-group">
          <legend>{group}</legend>
          <div className="interest-list">
            {interests.map(interest => (
              <label key={interest} className="interest-option">
                <input type="checkbox" checked={selected.includes(interest)} onChange={() => setSelected(current =>
                  current.includes(interest) ? current.filter(item => item !== interest) : [...current, interest])} />
                {interest}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <label className="area-select">Preferred area
        <select value={area} onChange={event => setArea(event.target.value)}>
          <option value="">All Siliguri</option>{areas.map(item => <option key={item}>{item}</option>)}
        </select>
      </label>
      <div className="personal-actions">
        <button className="text-link" type="button" onClick={() => setSelected(allInterests)}>Select all</button>
        <button className="text-link" type="button" onClick={() => { if (skipPreferences()) close?.(); }}>Skip</button>
        <button className="source-link" type="button" onClick={() => { if (setPreferences(selected, area)) close?.(); }}>Save preferences</button>
      </div>
      {data.error && <p role="alert">{data.error}</p>}
    </div>
  );
}

export function HomePersonalisation() {
  const data = usePersonalisation();
  const [editing, setEditing] = useState(false);
  const [now] = useState(() => new Date());
  const recommendations = recommend(data, now);
  const catalog = getCatalog();
  const recent = data.recent.map(entry => catalog.find(item => sameItem(item, entry))).filter(item => item !== undefined);
  return (
    <section className="section container">
      {!data.onboardingDone && <details className="personal-prompt">
        <summary>Let&apos;s make Townza yours. <span>What do you enjoy discovering around your city?</span></summary>
        <InterestForm />
      </details>}
      <div className="section-heading">
        <div><p className="eyebrow">Discover more</p><h2>Picked for you</h2></div>
        <button type="button" className="text-link" onClick={() => setEditing(!editing)}>Edit interests</button>
      </div>
      {editing && <InterestForm close={() => setEditing(false)} />}
      <div className="news-grid">{recommendations.map(item => <PersonalCard key={`${item.type}-${item.id}`} item={item} reason={item.reason} />)}</div>
      {recent.length > 0 && <div className="recent-section">
        <div className="section-heading"><h2>Recently viewed</h2><button className="text-link" onClick={clearRecentlyViewed}>Clear history</button></div>
        <div className="personal-links">{recent.map(item => <Link key={`${item.type}-${item.id}`} href={item.href}>{item.title} <span>{item.label}</span></Link>)}</div>
      </div>}
    </section>
  );
}

export function PersonalDashboard() {
  const data = usePersonalisation();
  const [editing, setEditing] = useState(false);
  const [now] = useState(() => new Date());
  const catalog = getCatalog();
  const saved = data.saved.map(ref => catalog.find(item => sameItem(item, ref))).filter(item => item !== undefined);
  const recent = data.recent.map(ref => catalog.find(item => sameItem(item, ref))).filter(item => item !== undefined);
  const recommended = recommend(data, now, Infinity).filter(item => item.type === "event").slice(0, 3);
  return (
    <div className="section container">
      <div className="section-heading"><div><h2>Your interests</h2><p>{data.interests.join(", ") || "No interests selected yet."} {data.area && `· ${data.area}`}</p></div><button className="text-link" onClick={() => setEditing(!editing)}>Edit interests</button></div>
      {data.area && <p>Explore {data.area}: <Link className="text-link" href={`/explore/restaurants?area=${encodeURIComponent(data.area)}`}>restaurants</Link> · <Link className="text-link" href={`/explore/pubs?area=${encodeURIComponent(data.area)}`}>pubs</Link></p>}
      {editing && <InterestForm close={() => setEditing(false)} />}
      <div className="section-heading"><h2>Saved items</h2><div className="personal-actions"><Link href="/saved" className="text-link">View saved</Link><button className="text-link" onClick={clearSaved}>Clear saved items</button></div></div>
      {saved.length ? ["Restaurants", "Pubs", "Events", "News", "Demo offer"].map(label => {
        const group = saved.filter(item => item.label === label);
        return group.length > 0 && <div key={label} className="recent-section"><h3>{label === "Demo offer" ? "Offers" : label}</h3><div className="personal-links">{group.map(item => <Link key={item.id} href={item.href}>{item.title} <span>{item.label}</span></Link>)}</div></div>;
      }) : <p className="empty-state">No saved items yet.</p>}
      <div className="section-heading recent-section"><h2>Recently viewed</h2><button className="text-link" onClick={clearRecentlyViewed}>Clear history</button></div>
      {recent.length ? <div className="personal-links">{recent.map(item => <Link key={item.id} href={item.href}>{item.title} <span>{item.label}</span></Link>)}</div> : <p className="empty-state">No recently viewed items.</p>}
      {recommended.length > 0 && <div className="recent-section"><h2>Recommended upcoming events</h2><div className="news-grid">{recommended.map(item => <PersonalCard key={item.id} item={item} />)}</div></div>}
      <button className="text-link recent-section" onClick={() => { clearAllPersonalData(); setEditing(false); }}>Reset personalisation</button>
      {data.error && <p role="alert">{data.error}</p>}
    </div>
  );
}
