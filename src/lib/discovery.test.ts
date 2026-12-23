import { describe, expect, it } from "vitest";
import { events } from "../data/events";
import { calendarEvent } from "./calendar";
import { eventInPeriod } from "./eventFilters";
import { recommend, searchCatalog } from "./discovery";

const now = new Date("2026-12-22T12:00:00+05:30");

describe("personal discovery", () => {
  it("finds matching local places and upcoming music this weekend", () => {
    expect(searchCatalog("Best restaurants in Siliguri", now).some(item => item.label === "Restaurants")).toBe(true);
    expect(searchCatalog("DJ night this weekend", now).some(item => item.slug === "disco-fever")).toBe(true);
    expect(searchCatalog("DJ night this weekend", new Date("2027-01-12"))).toHaveLength(0);
  });

  it("recommends interests without including expired events", () => {
    const items = recommend({ interests: ["Pubs"], area: "", onboardingDone: true, saved: [], recent: [], searches: [] }, new Date("2027-02-01"));
    expect(items[0].label).toBe("Pubs");
    expect(items.some(item => item.type === "event")).toBe(false);
  });

  it("includes ongoing events in date filters", () => {
    const fair = events.find(event => event.slug === "india-global-grand-trade-fair")!;
    expect(eventInPeriod(fair, "today", now)).toBe(true);
    expect(eventInPeriod(fair, "weekend", now)).toBe(true);
    expect(eventInPeriod(fair, "nextweek", new Date("2027-01-04T12:00:00+05:30"))).toBe(false);
    const friday = events.find(event => event.slug === "christmas-amilo")!;
    expect(eventInPeriod(friday, "saturday", now)).toBe(false);
    expect(searchCatalog("Events on Saturday", now).some(item => item.slug === "christmas-amilo")).toBe(false);
  });

  it("uses exclusive all-day ends and real timed event instants", () => {
    const fair = events.find(event => event.slug === "india-global-grand-trade-fair")!;
    const music = events.find(event => event.slug === "mandala-music-festival-3")!;
    expect(calendarEvent(fair, now)).toContain("DTEND;VALUE=DATE:20270104");
    expect(calendarEvent(music, now)).toContain("DTSTART:20261226T083000Z");
    const mixed = { ...music, endDate: "2026-12-27", description: "é".repeat(90) };
    const ics = calendarEvent(mixed, now);
    expect(ics).toContain("DTSTART;VALUE=DATE:20261226");
    expect(ics).toContain("DTEND;VALUE=DATE:20261228");
    expect(ics.split("\r\n").every(line => new TextEncoder().encode(line).length <= 75)).toBe(true);
  });
});
