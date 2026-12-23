import { businesses } from "../data/businesses";
import { events } from "../data/events";
import { news } from "../data/news";
import { offers } from "../data/offers";
import { eventStatus } from "../data/repositories";
import { siteConfig } from "../config/site";
import { eventInPeriod, eventLocality } from "./eventFilters";
import type { ItemRef, PersonalData } from "./personalisation";

export type DiscoveryItem = ItemRef & {
  title: string; href: string; label: string; description: string; image: string; imageAlt: string;
  searchable: string; area?: string;
};

export function getCatalog(): DiscoveryItem[] {
  return [
    ...businesses.map(p => ({ type: "place" as const, id: p.id, slug: p.slug, title: p.name, href: `/places/${p.slug}`, label: p.category, description: `${p.area} · ${p.categories.join(", ")}`, image: p.coverImage, imageAlt: p.imageAlt, area: p.area, searchable: [p.name, p.area, p.address, p.description, ...p.categories].join(" ") })),
    ...events.map(e => ({ type: "event" as const, id: e.id, slug: e.slug, title: e.title, href: `/events/${e.slug}`, label: "Events", description: `${e.venue} · ${eventLocality(e)} · ${e.category}`, image: e.coverImage, imageAlt: e.imageAlt, searchable: [e.title, e.venue, e.address, eventLocality(e), e.organizer ?? "", e.category, e.description, ...(e.tags ?? [])].join(" ") })),
    ...news.filter(n => n.status === "published").map(n => ({ type: "news" as const, id: n.id, slug: n.slug, title: n.title, href: `/news/${n.slug}`, label: "News", description: `${n.category} · ${n.sourceName}`, image: n.coverImage, imageAlt: n.imageAlt, searchable: [n.title, n.category, n.excerpt, ...n.tags].join(" ") })),
    ...(siteConfig.showDemoOffers ? offers.filter(o => o.status === "demo") : []).map(o => ({ type: "offer" as const, id: o.id, slug: o.slug, title: o.title, href: `/offers#${o.slug}`, label: "Demo offer", description: `${o.businessName} · Not redeemable`, image: o.coverImage, imageAlt: o.imageAlt, searchable: [o.title, o.businessName, o.description].join(" ") })),
  ];
}

export const interestGroups = {
  Food: ["Restaurants", "Cafes", "Street food", "Fine dining", "Family restaurants", "New food places"],
  Nightlife: ["Pubs", "Bars", "Live music", "DJ nights", "Nightlife events"],
  Events: ["Concerts", "Sports tournaments", "Workshops", "Exhibitions", "Festivals", "Community events"],
  "Local discovery": ["New store openings", "Shopping", "Local news", "City updates", "Cultural activities"],
};

const aliases: Record<string, string[]> = {
  restaurants: ["restaurant", "food", "dining"], cafes: ["cafe", "coffee"], "street food": ["street food"], "fine dining": ["fine dining"],
  "family restaurants": ["family"], "new food places": ["restaurant"], pubs: ["pub"], bars: ["bar"], "live music": ["live music", "music"],
  "dj nights": ["dj", "nightlife"], "nightlife events": ["nightlife"], concerts: ["music", "festival"], "sports tournaments": ["sports", "run"],
  workshops: ["workshop"], exhibitions: ["exhibition", "fair"], festivals: ["festival"], "community events": ["community", "market"],
  "new store openings": ["opening"], shopping: ["shopping", "market"], "local news": ["news"], "city updates": ["city updates", "civic"],
  "cultural activities": ["culture", "cultural"],
};

export function recommend(data: PersonalData, now: Date, limit = 6) {
  const upcoming = new Set(events.filter(event => {
    const status = eventStatus(event, now);
    return status === "upcoming" || status === "ongoing";
  }).map(event => event.id));
  const savedTypes = new Set(data.saved.map(item => item.type));
  const recentTypes = new Set(data.recent.map(item => item.type));
  return getCatalog().filter(item => item.type !== "event" || upcoming.has(item.id)).map(item => {
    const text = `${item.label} ${item.searchable}`.toLowerCase();
    const match = data.interests.find(interest => (aliases[interest.toLowerCase()] ?? [interest.toLowerCase()]).some(term => text.includes(term)));
    const age = item.type === "news" ? now.getTime() - Date.parse(news.find(n => n.id === item.id)?.publishedAt ?? "") : Infinity;
    const place = item.type === "place" ? businesses.find(p => p.id === item.id) : undefined;
    const event = item.type === "event" ? events.find(entry => entry.id === item.id) : undefined;
    const soon = event && eventInPeriod(event, "weekend", now);
    const score = (match ? 10 : 0) + (data.area && data.area === item.area ? 4 : 0) +
      (savedTypes.has(item.type) ? 2 : 0) + (recentTypes.has(item.type) ? 2 : 0) +
      (item.type === "event" ? 2 : 0) + (soon ? 1 : 0) + (age >= 0 && age < 7 * 86400000 ? 2 : 0) +
      (place?.verificationStatus === "source-checked" || place?.verificationStatus === "verified" ? 1 : 0);
    return { ...item, score, reason: match ? `Because you like ${match.toLowerCase()}` : recentTypes.has(item.type) ? "Recently viewed category" : soon ? "Upcoming this weekend" : undefined };
  }).sort((a, b) => b.score - a.score).slice(0, limit);
}

export function searchCatalog(query: string, now: Date) {
  const ignored = new Set(["in", "the", "a", "on", "for", "best", "siliguri", "this", "new", "near", "weekend", "saturday", "sunday"]);
  const terms = query.toLowerCase().match(/[\p{L}\p{N}]+/gu)?.filter(word => !ignored.has(word)) ?? [];
  if (!terms.length) return [];
  return getCatalog().filter(item => {
    if (item.type === "event") {
      const event = events.find(e => e.id === item.id);
      if (!event || (eventStatus(event, now) !== "upcoming" && eventStatus(event, now) !== "ongoing")) return false;
      const period = /\bsaturday\b/i.test(query) ? "saturday" : /\bsunday\b/i.test(query) ? "sunday" : /\bweekend\b/i.test(query) ? "weekend" : "";
      if (period && !eventInPeriod(event, period, now)) return false;
    } else if (/\b(weekend|saturday|sunday)\b/i.test(query)) {
      return false;
    }
    const text = `${item.searchable} ${item.label}`.toLowerCase();
    return terms.every(term => text.includes(term) || (term.endsWith("s") && text.includes(term.slice(0, -1))) || (term === "dj" && /nightlife|music/.test(text)));
  });
}
