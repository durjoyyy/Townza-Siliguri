"use client";

import type { CityEvent } from "@/types/content";
import { calendarEvent, googleCalendarUrl } from "@/lib/calendar";
export function CalendarButton({ event, eventUrl }: { event: CityEvent; eventUrl: string }) {
  return <>
    <a className="text-link" href={googleCalendarUrl(event, eventUrl)} target="_blank" rel="noopener noreferrer">Add to Google Calendar</a>
    <button className="text-link" type="button" onClick={() => {
      const url = URL.createObjectURL(new Blob([calendarEvent(event, new Date(), eventUrl)], { type: "text/calendar;charset=utf-8" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = `${event.slug}.ics`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }}>Download .ics</button>
  </>;
}
