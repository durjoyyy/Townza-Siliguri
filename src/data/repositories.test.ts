import { describe, expect, it } from "vitest";
import { eventGroup, eventStatus, getActiveOffers, getDemoOffers, getLatestNews, getPastEvents, getUpcomingEvents, getWeeklyNews, searchCity } from "./repositories";
import { events } from "./events";
import { businesses } from "./businesses";
import { news } from "./news";
import { offers } from "./offers";

describe("Townza content repositories", () => {
  const now = new Date("2026-12-21T19:00:00+05:30");

  it("orders ongoing and upcoming events by Siliguri start time", () => {
    const calendar = getUpcomingEvents(now).filter(event =>
      ["india-global-grand-trade-fair", "darjeeling-orange-festival", "mandala-music-festival-3"].includes(event.slug)
    );
    expect(calendar.map(e => e.slug)).toEqual(["india-global-grand-trade-fair", "darjeeling-orange-festival", "mandala-music-festival-3"]);
    expect(calendar.map(e => eventStatus(e, now))).toEqual(["ongoing", "upcoming", "upcoming"]);
    expect(calendar.map(e => eventGroup(e, now))).toEqual(["Today", "This week", "This week"]);
    expect(eventStatus(calendar[0], new Date("2027-01-03T23:59:59+05:30"))).toBe("ongoing");
    expect(eventStatus(calendar[2], new Date("2026-12-27T22:00:00+05:30"))).toBe("past");
  });

  it("includes the preceding seven dates and today in Siliguri, never future stories", () => {
    const latest = getWeeklyNews(new Date("2026-12-22T00:44:00+05:30"));
    expect(latest).toHaveLength(5);
    expect(latest.every(a => a.publishedAt >= "2026-12-15" && a.publishedAt < "2026-12-23")).toBe(true);
    expect(getWeeklyNews(new Date("2026-12-27T23:59:00+05:30")).some(a => a.slug === "bank-officers-meeting")).toBe(true);
    expect(getWeeklyNews(new Date("2026-12-28T00:00:00+05:30")).some(a => a.slug === "bank-officers-meeting")).toBe(false);
    expect(getWeeklyNews(new Date("2026-12-20T15:00:00+05:30")).some(a => a.slug === "bank-officers-meeting")).toBe(false);
  });

  it("matches business names and titles without returning expired events", () => {
    expect(searchCity(" BARBEQUE  nation ", now)[0].href).toBe("/places/barbeque-nation");
    expect(searchCity("university", now)[0].href).toBe("/news/nbu-vice-chancellor");
    expect(searchCity("mandala", new Date("2027-01-10"))).toHaveLength(0);
    expect(searchCity("salbari", now).some(item => item.href === "/events/dec-days")).toBe(true);
  });
  it("returns only published latest news", () => {
    const articles = getLatestNews();
    expect(articles.length).toBeGreaterThan(0);
    expect(articles.every((article) => article.status === "published")).toBe(true);
  });

  it("filters out events that ended before the supplied date", () => {
    const beforeFestival = getUpcomingEvents(new Date("2026-12-17T00:00:00+05:30"));
    expect(beforeFestival.some((event) => event.slug === "india-global-grand-trade-fair")).toBe(true);

    const after = new Date("2027-01-04T00:00:00+05:30");
    expect(getUpcomingEvents(after).some(e => e.slug === "india-global-grand-trade-fair")).toBe(false);
    expect(getPastEvents(after).some(e => e.slug === "india-global-grand-trade-fair")).toBe(true);
  });

  it("keeps the current calendar and archive disjoint and complete", () => {
    const current = getUpcomingEvents(now);
    const past = getPastEvents(now);
    expect(past.every(event => eventStatus(event, now) === "past")).toBe(true);
    expect(current.every(event => eventStatus(event, now) !== "past")).toBe(true);
    expect([...past, ...current].map(e => e.id).sort()).toEqual(events.map(e => e.id).sort());
  });

  it("does not publish demo offers as redeemable", () => {
    expect(getDemoOffers()).toHaveLength(9);
    expect(getActiveOffers(now)).toEqual([]);
    expect(getDemoOffers().some(offer => "couponCode" in offer || "redemptionInstructions" in offer)).toBe(false);
  });

  it("keeps identifiers unique and does not pass one venue's photo off as another", () => {
    const records = [...news, ...events, ...businesses, ...offers];
    expect(new Set(records.map(record => record.id)).size).toBe(records.length);
    for (const collection of [news, events, businesses, offers]) {
      expect(new Set(collection.map(record => record.slug)).size).toBe(collection.length);
    }
    expect(new Set(businesses.map(place => place.coverImage)).size).toBe(businesses.length);
  });
});
