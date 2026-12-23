import { eventStatus } from "@/data/repositories";
import { siliguri } from "@/config/city";
import { eventInPeriod } from "@/lib/eventFilters";
import { makeTicket } from "@/lib/whatsOn";
import type { CityEvent } from "@/types/content";
import { TicketCard } from "./TicketCard";

const day = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: siliguri.timezone });

function dayLabel(event: CityEvent, now: Date) {
  const status = eventStatus(event, now);
  if (status === "ongoing") return "On now";
  if (status === "past" || status === "cancelled") return "Finished or cancelled";
  if (eventInPeriod(event, "today", now)) return "Later today";
  if (eventInPeriod(event, "tomorrow", now)) return "Tomorrow";
  return day.format(new Date(event.startDate));
}

export function EventList({ events, now }: { events: CityEvent[]; now: Date }) {
  const groups = Map.groupBy(events, event => dayLabel(event, now));
  return Array.from(groups, ([group, items]) => (
    <section key={group} className="event-group">
      <h3>{group}</h3>
      <ul className="tickets">
        {items.map((event, index) => <TicketCard key={event.id} ticket={makeTicket(event, now, event.timezone ?? siliguri.timezone)} index={index} />)}
      </ul>
    </section>
  ));
}
