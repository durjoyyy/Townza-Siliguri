import { describe, expect, it } from "vitest";
import { events } from "../data/events";
import { parseAirQuality, parseWeather } from "./cityConditions";
import { validateTip } from "./cityTips";
import { makeDailyBrief } from "./dailyBrief";
import type { FeedItem } from "./newsFeed";
import { defaultTab, makeTicket } from "./whatsOn";

const zone = "Asia/Kolkata";
const now = new Date("2026-12-23T06:00:00+05:30");
const story = (id: string, title: string, publishedAt: string, extra: Partial<FeedItem> = {}): FeedItem => ({
  id, title, publishedAt, summary: "", category: "City", sourceName: "Source", sourceUrl: `https://example.com/${id}`,
  image: { src: "", alt: "", credit: "", sourceUrl: "" }, ...extra,
});

describe("daily brief", () => {
  it("leads with things happening today and leaves out incidents, stale and past announcements", () => {
    const brief = makeDailyBrief([
      story("fresh", "New library opens", "2026-12-22T10:00:00+05:30"),
      story("today", "Puja plans reviewed", "2026-12-19T10:00:00+05:30", { summary: "Ahead of the puja on 23 December." }),
      story("crime", "Two arrested after theft", "2026-12-22T12:00:00+05:30"),
      story("over", "Visit scheduled for 18 December", "2026-12-17T10:00:00+05:30"),
      story("old", "Book fair ends", "2026-12-10T10:00:00+05:30"),
      story("range", "Festival brings growers", "2026-12-18T10:00:00+05:30", { summary: "On 26 and 27 December." }),
    ], now, zone);
    expect(brief.map(item => item.id)).toEqual(["today", "fresh", "range"]);
    expect(brief.map(item => item.happeningToday)).toEqual([true, false, false]);
  });

  it("reads January dates mentioned in December as next year", () => {
    const [item] = makeDailyBrief([story("jan", "Fair scheduled for 3 January", "2026-12-22T10:00:00+05:30")], now, zone);
    expect(item.id).toBe("jan");
  });
});

describe("event tickets", () => {
  const ticket = (id: string) => makeTicket(events.find(event => event.id === id)!, now, zone);

  it("shows ongoing, timed, all-day and free events correctly", () => {
    expect(ticket("india-global-grand-trade-fair")).toMatchObject({ main: "Now", bottom: "till 3 Jan", time: "", tabs: ["today", "tomorrow", "weekend"] });
    expect(ticket("northeast-night")).toMatchObject({ top: "Thu", main: "24", bottom: "Dec", time: "7 pm", price: "Free", tabs: ["tomorrow", "free"] });
    expect(ticket("darjeeling-orange-festival")).toMatchObject({ time: "", price: "Check price", tabs: ["weekend"] });
  });

  it("opens on the first day with a real choice", () => {
    const fair = ticket("india-global-grand-trade-fair");
    const tomorrow = ticket("northeast-night");
    expect(defaultTab([fair, tomorrow, { ...tomorrow, id: "b" }])).toBe("tomorrow");
    expect(defaultTab([fair])).toBe("today");
    expect(defaultTab([])).toBe("today");
  });
});

describe("weather and air quality", () => {
  const payload = {
    current: { time: "2026-12-23T06:00", temperature_2m: 14.9, apparent_temperature: 14.1, is_day: 0, weather_code: 3 },
    daily: { temperature_2m_max: [23.7], temperature_2m_min: [14.7], precipitation_probability_max: [0], sunset: ["2026-12-23T16:49"] },
  };

  it("turns a forecast into readable conditions", () => {
    expect(parseWeather(payload)).toMatchObject({ temperature: 15, feelsLike: 14, high: 24, low: 15, sunset: "4:49 pm", isDay: false, label: "Cloudy", headline: "Hoodie weather" });
    expect(parseWeather({ ...payload, daily: { ...payload.daily, precipitation_probability_max: [80] } })?.headline).toBe("Umbrella weather");
  });

  it("returns nothing for incomplete data instead of inventing readings", () => {
    expect(parseWeather({ current: {} })).toBeNull();
    expect(parseAirQuality({ current: { us_aqi: null } })).toBeNull();
  });

  it.each([[50, "good"], [51, "moderate"], [101, "sensitive"], [151, "unhealthy"], [201, "very-unhealthy"], [301, "hazardous"]])("rates AQI %i as %s", (aqi, level) => {
    expect(parseAirQuality({ current: { us_aqi: aqi } })?.level).toBe(level);
  });
});

describe("tips", () => {
  const tip = { kind: "event", what: "Open mic night", where: "Hill Cart Road", when: "", contact: "+91 98765 43210" };

  it("accepts a phone or email and only needs a place when it makes sense", () => {
    expect(validateTip(tip).ok).toBe(true);
    expect(validateTip({ ...tip, contact: "a@b.in" }).ok).toBe(true);
    expect(validateTip({ ...tip, where: "" }).ok).toBe(false);
    expect(validateTip({ ...tip, kind: "city", where: "" }).ok).toBe(true);
  });

  it("rejects unusable contacts, unknown kinds and malformed bodies", () => {
    expect(validateTip({ ...tip, contact: "123" }).ok).toBe(false);
    expect(validateTip({ ...tip, kind: "spam" }).ok).toBe(false);
    expect(validateTip(null).ok).toBe(false);
  });
});
