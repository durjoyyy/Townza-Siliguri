import { describe, expect, it } from "vitest";
import { events } from "../data/events";
import { calendarEvent, googleCalendarUrl } from "./calendar";

describe("event calendar exports", () => {
  it("exports inclusive all-day events using the exclusive following day", () => {
    const event = events.find(entry => entry.slug === "darjeeling-orange-festival")!;
    const ics = calendarEvent(event, new Date("2026-12-22T00:00:00Z"), "https://townza.netlify.app/events/darjeeling-orange-festival");
    expect(ics).toContain("DTSTART;VALUE=DATE:20261226");
    expect(ics).toContain("DTEND;VALUE=DATE:20261228");
    expect(ics).toContain("URL:https://townza.netlify.app/events/darjeeling-orange-festival");
  });

  it("escapes event text and encodes timed Google Calendar URLs", () => {
    const event = events.find(entry => entry.slug === "mandala-music-festival-3")!;
    const ics = calendarEvent({ ...event, title: "Music, lights; live\nin Siliguri" });
    expect(ics).toContain("SUMMARY:Music\\, lights\\; live\\nin Siliguri");
    const url = new URL(googleCalendarUrl(event, "https://townza.netlify.app/events/mandala-music-festival-3"));
    expect(url.searchParams.get("dates")).toBe("20261226T083000Z/20261227T163000Z");
    expect(url.searchParams.get("details")).toContain("Event details: https://townza.netlify.app/events/mandala-music-festival-3");
  });
});
