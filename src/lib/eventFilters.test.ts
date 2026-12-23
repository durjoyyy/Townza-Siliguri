import { describe, expect, it } from "vitest";
import { events } from "../data/events";
import { eventDateRangeError, eventInDateRange, eventInPeriod, eventLocality } from "./eventFilters";

describe("event filters", () => {
  const multiDay = events.find(event => event.slug === "grand-casa-christmas-market")!;

  it("includes events overlapping inclusive custom date ranges and rejects invalid ranges", () => {
    expect(eventInDateRange(multiDay, "2026-12-25", "2026-12-25")).toBe(true);
    expect(eventInDateRange(multiDay, "2026-12-26", "2026-12-30")).toBe(false);
    expect(eventInDateRange(multiDay, "2026-02-30", "")).toBe(false);
    expect(eventInDateRange(multiDay, "2026-12-27", "2026-12-24")).toBe(false);
    expect(eventDateRangeError("2026-12-27", "2026-12-24")).toMatch(/end date/i);
  });

  it("matches event days in Siliguri local time and derives an area from the address", () => {
    const timed = events.find(event => event.slug === "mandala-music-festival-3")!;
    expect(eventInPeriod(timed, "today", new Date("2026-12-26T00:15:00+05:30"))).toBe(true);
    expect(eventInPeriod(timed, "today", new Date("2026-12-25T19:00:00Z"))).toBe(true);
    expect(eventLocality(multiDay)).toBe("Matigara");
  });
});
