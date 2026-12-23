import type { CityEvent } from "../types/content";
import { eventStatus } from "../data/repositories";
import { eventInPeriod, eventLocality } from "./eventFilters";

export const whatsOnTabs = [
  { id: "today", label: "Today" },
  { id: "tomorrow", label: "Tomorrow" },
  { id: "weekend", label: "Weekend" },
  { id: "free", label: "Free" },
] as const;

export type WhatsOnTab = (typeof whatsOnTabs)[number]["id"];
export type TicketTone = "blue" | "pink" | "yellow" | "orange" | "green" | "sky";

export type Ticket = {
  id: string;
  slug: string;
  title: string;
  place: string;
  category: string;
  tone: TicketTone;
  startsAt: string;
  top: string;
  main: string;
  bottom: string;
  time: string;
  ended?: string;
  price: string;
  free: boolean;
  age?: string;
  sponsored: boolean;
  tabs: WhatsOnTab[];
};

const tones: Record<string, TicketTone> = {
  Nightlife: "blue", Music: "pink", Markets: "yellow", Exhibition: "yellow",
  "Food and Culture": "orange", Festival: "orange", Sports: "green", Literature: "sky",
};

function isFree(event: CityEvent) {
  return event.priceType ? event.priceType === "free" : /^free\b/i.test(event.priceLabel ?? "");
}

export function makeTicket(event: CityEvent, now: Date, timeZone: string): Ticket {
  const start = new Date(event.startDate);
  const format = (date: Date, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-IN", { ...options, timeZone }).format(date);
  const status = eventStatus(event, now);
  const ongoing = status === "ongoing";
  const free = isFree(event);
  const tabs = whatsOnTabs.map(tab => tab.id).filter(tab => tab === "free" ? free : eventInPeriod(event, tab, now));
  const time = event.startDate.includes("T")
    ? format(start, { hour: "numeric", minute: "2-digit", hour12: true }).replace(":00", "") : "";

  return {
    id: event.id,
    slug: event.slug,
    title: event.title,
    place: [...new Set([event.venue, eventLocality(event)])].join(", "),
    category: event.category,
    tone: tones[event.category] ?? "sky",
    startsAt: event.startDate,
    top: ongoing ? "On" : format(start, { weekday: "short" }),
    main: ongoing ? "Now" : format(start, { day: "numeric" }),
    bottom: ongoing ? `till ${format(new Date(event.endDate), { day: "numeric", month: "short" })}` : format(start, { month: "short" }),
    time: ongoing ? "" : time,
    ended: status === "past" ? "Ended" : status === "cancelled" ? "Cancelled" : undefined,
    price: free ? "Free" : !event.priceLabel || event.priceType === "unannounced" ? "Check price" : event.priceLabel,
    free,
    age: event.ageRestriction,
    sponsored: event.isSponsored,
    tabs,
  };
}

/** Opens on the first day with a decent choice, so a quiet Wednesday doesn't look like an empty city. */
export function defaultTab(tickets: readonly Ticket[]): WhatsOnTab {
  const count = (tab: WhatsOnTab) => tickets.filter(ticket => ticket.tabs.includes(tab)).length;
  const days = ["today", "tomorrow", "weekend"] as const;
  return days.find(tab => count(tab) >= 3) ?? days.find(tab => count(tab) > 0) ?? "today";
}
