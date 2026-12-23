import { news } from "./news";
import { events } from "./events";
import { businesses } from "./businesses";
import { offers } from "./offers";
import { siliguri } from "../config/city";
import { siteConfig } from "../config/site";
import { discoveryCategories } from "../config/categories";
import type { BusinessOffer, CityEvent, EventStatus } from "../types/content";
import { eventLocality } from "../lib/eventFilters";

const localDay = new Intl.DateTimeFormat("sv-SE", { timeZone: siliguri.timezone });
const dayMs = 86_400_000;

export function getWeeklyNews(now: Date) {
  const firstDay = Date.parse(localDay.format(now)) - 7 * dayMs;
  return getLatestNews().filter(({ publishedAt }) =>
    Date.parse(publishedAt) <= now.getTime() &&
    Date.parse(localDay.format(new Date(publishedAt))) >= firstDay
  ).slice(0, 5);
}

export function getLatestNews(limit?: number) {
  const latest = [...news]
    .filter((item) => item.status === "published")
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
  return typeof limit === "number" ? latest.slice(0, limit) : latest;
}

export function getFeaturedNews(limit?: number) {
  const featured = getLatestNews().filter((item) => item.featured);
  return typeof limit === "number" ? featured.slice(0, limit) : featured;
}

export function getNewsBySlug(slug: string) {
  return news.find((item) => item.slug === slug && item.status === "published");
}

// Date-only listings cover the whole local day, without implying opening hours.
function boundary(value: string, end = false) {
  if (value.includes("T")) return Date.parse(value);
  return Date.parse(`${value}T00:00:00+05:30`) + (end ? dayMs : 0);
}

export function eventStatus(event: CityEvent, now: Date): EventStatus {
  if (event.cancelled) return "cancelled";
  if (now.getTime() >= boundary(event.endDate, true)) return "past";
  return now.getTime() < boundary(event.startDate) ? "upcoming" : "ongoing";
}

export function eventGroup(event: CityEvent, now: Date) {
  if (eventStatus(event, now) === "past") return "Past events";
  if (eventStatus(event, now) === "cancelled") return "Cancelled";
  const today = new Date(localDay.format(now));
  const start = Date.parse(localDay.format(boundary(event.startDate)));
  const days = (start - today.getTime()) / dayMs;
  if (days <= 0) return "Today";
  return days <= (7 - today.getUTCDay()) % 7 ? "This week" : "Upcoming";
}

export function getUpcomingEvents(now = new Date()) {
  return events
    .filter((event) => eventStatus(event, now) !== "past" && eventStatus(event, now) !== "cancelled")
    .sort((a, b) => boundary(a.startDate) - boundary(b.startDate));
}

export function getPastEvents(now = new Date()) {
  return events
    .filter(event => eventStatus(event, now) === "past" || eventStatus(event, now) === "cancelled")
    .sort((a, b) => boundary(a.startDate) - boundary(b.startDate));
}

export function getFeaturedEvents(now = new Date(), limit = 3) {
  return getUpcomingEvents(now).filter(event => event.featured).slice(0, limit);
}

export function getEventsThisMonth(now = new Date()) {
  const month = localDay.format(now).slice(0, 7);
  const start = Date.parse(`${month}-01T00:00:00+05:30`);
  const next = new Date(start);
  next.setUTCMonth(next.getUTCMonth() + 1);
  return getUpcomingEvents(now).filter(event =>
    boundary(event.startDate) < next.getTime() && boundary(event.endDate, true) > start
  );
}

export function getRestaurants() {
  return businesses.filter(place => place.category === "Restaurants");
}

export function getPubs() {
  return businesses.filter(place => place.category === "Pubs");
}

export function getFeaturedBusinesses() {
  return businesses.filter(place => place.isFeatured);
}

export function getDemoOffers() {
  return offers.filter(offer => offer.status === "demo");
}

export function getActiveOffers(now = new Date()) {
  return offers.filter((offer): offer is BusinessOffer =>
    offer.status === "verified-active" && boundary(offer.validFrom) <= now.getTime() &&
    now.getTime() < boundary(offer.validUntil, true)
  );
}

export function getTrendingEvents(limit?: number) {
  const trending = getUpcomingEvents().sort((a, b) => Number(b.featured) - Number(a.featured));
  return typeof limit === "number" ? trending.slice(0, limit) : trending;
}

export function getEventBySlug(slug: string) {
  return events.find((item) => item.slug === slug);
}

export function searchCity(query: string, now = new Date()) {
  const normalize = (value: string) => value.toLowerCase().trim().replace(/\s+/g, " ");
  const term = normalize(query);
  if (!term) return [];
  return [
    ...discoveryCategories.map(({ title, href }) => ({ title, href, type: "Explore" })),
    ...businesses.map(({ name, slug, category }) => ({ title: name, href: `/places/${slug}`, type: category })),
    ...getUpcomingEvents(now).map(event => ({
      title: event.title,
      href: `/events/${event.slug}`,
      type: "Events",
      keywords: [event.venue, event.address, event.locality ?? "", eventLocality(event), event.organizer ?? "", event.category].join(" "),
    })),
    ...getLatestNews().map(({ title, slug }) => ({ title, href: `/news/${slug}`, type: "News" })),
    ...(siteConfig.showDemoOffers ? [{ title: "Demo offers", href: "/offers", type: "Offers" }] : []),
  ].filter(item => normalize(`${item.title} ${item.type} ${"keywords" in item ? item.keywords : ""}`).includes(term))
    .map(({ title, href, type }) => ({ title, href, type }));
}
