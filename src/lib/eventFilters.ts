import type { CityEvent } from "@/types/content";

const dayMs = 86400000;
const local = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Kolkata" });
const eventDay = (value: string) => value.includes("T") ? local.format(new Date(value)) : value;

export function eventDateRangeError(from: string, to: string) {
  if ((from && !validDate(from)) || (to && !validDate(to))) return "Enter valid dates for the event range.";
  if (from && to && from > to) return "The end date must be on or after the start date.";
  return "";
}

export function eventInDateRange(event: CityEvent, from: string, to: string) {
  if (eventDateRangeError(from, to)) return false;
  const start = eventDay(event.startDate);
  const end = eventDay(event.endDate);
  return (!from || end >= from) && (!to || start <= to);
}

function validDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return date.toISOString().slice(0, 10) === value;
}

export function eventLocality(event: CityEvent) {
  if (event.locality) return event.locality;
  const withoutVenue = event.address.replace(new RegExp(`^${event.venue.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[, ]*`, "i"), "");
  return withoutVenue.split(",").reverse().find(part => part.trim() && !/siliguri|west bengal|\d/.test(part.toLowerCase()))?.trim() || "Siliguri";
}

export function eventInPeriod(event: CityEvent, period: string, now: Date) {
  const today = Date.parse(local.format(now));
  const weekday = new Date(today).getUTCDay();
  const monday = today - ((weekday + 6) % 7) * dayMs;
  const ranges: Record<string, [number, number]> = {
    today: [today, today],
    tomorrow: [today + dayMs, today + dayMs],
    weekend: [monday + 5 * dayMs, monday + 6 * dayMs],
    saturday: [monday + 5 * dayMs, monday + 5 * dayMs],
    sunday: [monday + 6 * dayMs, monday + 6 * dayMs],
    week: [monday, monday + 6 * dayMs],
    nextweek: [monday + 7 * dayMs, monday + 13 * dayMs],
    month: [Date.parse(`${local.format(now).slice(0, 7)}-01`), 0],
  };
  if (period === "month") {
    const next = new Date(ranges.month[0]);
    next.setUTCMonth(next.getUTCMonth() + 1);
    ranges.month[1] = next.getTime() - dayMs;
  }
  const range = ranges[period];
  if (!range) return true;
  return Date.parse(eventDay(event.startDate)) <= range[1] && Date.parse(eventDay(event.endDate)) >= range[0];
}
