import type { CityEvent } from "@/types/content";

const escapeText = (value: string) => value.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
const utc = (date: Date) => date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const dateOnly = (value: string) => !value.includes("T");
const calendarDay = (value: string) => value.slice(0, 10).replace(/-/g, "");

function exclusiveEndDay(value: string) {
  return new Date(Date.parse(`${value.slice(0, 10)}T00:00:00Z`) + 86400000).toISOString().slice(0, 10).replace(/-/g, "");
}

function dateTime(value: string, end = false) {
  const date = dateOnly(value)
    ? new Date(`${value.slice(0, 10)}T${end ? "23:59:59" : "00:00:00"}+05:30`)
    : new Date(value);
  return utc(date);
}

export function googleCalendarUrl(event: CityEvent, eventUrl: string) {
  const allDay = dateOnly(event.startDate) || dateOnly(event.endDate);
  const start = allDay ? calendarDay(event.startDate) : dateTime(event.startDate);
  const end = allDay ? exclusiveEndDay(event.endDate) : dateTime(event.endDate, true);
  const details = [event.description, `Event details: ${eventUrl}`, `Source: ${event.sourceUrl}`].join("\n\n");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates: `${start}/${end}`,
    details,
    location: event.address,
    ctz: "Asia/Kolkata",
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

function fold(line: string) {
  const encoder = new TextEncoder();
  let result = "";
  let bytes = 0;
  for (const character of line) {
    const length = encoder.encode(character).length;
    if (bytes + length > 75) { result += "\r\n "; bytes = 1; }
    result += character;
    bytes += length;
  }
  return result;
}
export function calendarEvent(event: CityEvent, now = new Date(), eventUrl = "") {
  const allDay = dateOnly(event.startDate) || dateOnly(event.endDate);
  const dateLines = allDay ? [
    `DTSTART;VALUE=DATE:${calendarDay(event.startDate)}`,
    `DTEND;VALUE=DATE:${exclusiveEndDay(event.endDate)}`,
  ] : [`DTSTART:${dateTime(event.startDate)}`, `DTEND:${dateTime(event.endDate, true)}`];
  const description = [event.description, event.sourceUrl, eventUrl && `Event details: ${eventUrl}`].filter(Boolean).join("\n");
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Townza//Events//EN", "BEGIN:VEVENT",
    `UID:${escapeText(event.id)}@townza`, `DTSTAMP:${utc(now)}`, ...dateLines,
    `SUMMARY:${escapeText(event.title)}`, `LOCATION:${escapeText(event.address)}`,
    `DESCRIPTION:${escapeText(description)}`,
    ...(eventUrl ? [`URL:${escapeText(eventUrl)}`] : []),
    "END:VEVENT", "END:VCALENDAR", ""].map(fold).join("\r\n");
}
