import type { Metadata } from "next";
import Link from "next/link";
import { Ticket } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { EventList } from "@/components/EventList";
import { eventStatus, getPastEvents, getUpcomingEvents } from "@/data/repositories";
import { eventDateRangeError, eventInDateRange, eventInPeriod, eventLocality } from "@/lib/eventFilters";
import { readFilters, type DirectoryQuery } from "@/lib/directoryFilters";
import { EventFilters } from "@/components/EventFilters";
import { eventCategories } from "@/lib/eventCategories";
import { getSelectedCity } from "@/lib/selectedCity";

export const metadata: Metadata = { title: "Events", description: "Upcoming events and festivals in your city." };

const periods = { upcoming: "Upcoming", today: "Today", tomorrow: "Tomorrow", weekend: "This weekend", week: "This week", nextweek: "Next week", month: "This month", past: "Past events" } as const;

function isPeriod(value: string): value is keyof typeof periods {
  return Object.hasOwn(periods, value);
}

export default async function EventsPage({ searchParams }: { searchParams: Promise<DirectoryQuery & { when?: string | string[] }> }) {
  const params = await searchParams;
  const city = await getSelectedCity();
  const { when, price, status, from, to, category, query, area } = readFilters(params);
  const period = isPeriod(when) ? when : "upcoming";
  const now = new Date();
  const dateRangeError = eventDateRangeError(from, to);
  const inCity = (event: { city: string }) => event.city.toLowerCase() === city.name.toLowerCase();
  const upcoming = getUpcomingEvents(now).filter(inCity);
  const allEvents = period === "past" || status === "past" || status === "cancelled" ? getPastEvents(now).filter(inCity) : upcoming;
  const events = allEvents.filter(event => eventInPeriod(event, period, now) && eventInDateRange(event, from, to) &&
    (!category || event.category === category) &&
    (!area || eventLocality(event) === area) &&
    (!price || (event.priceType ?? (event.priceLabel ? (/free/i.test(event.priceLabel) ? "free" : "paid") : "unannounced")) === price) &&
    (!status || (status === "past" ? eventStatus(event, now) === "past" : eventStatus(event, now) === status)) &&
    [event.title, event.venue, event.address, event.locality ?? "", event.organizer ?? "", event.description, event.category].some(value => value.toLowerCase().includes(query.toLowerCase())));
  const heading = period === "upcoming" ? "Coming up" : periods[period];
  const types = eventCategories.filter(item => item.matches.some(match => upcoming.some(event => event.category === match)));

  return (
    <>
      <PageHeader title={`What's going on in ${city.name}`} icon={Ticket}>
        <p>Gigs, markets, matches and open mics, all in one place.</p>
        <Link className="source-link" href="/tell-us?type=event">Add an event</Link>
      </PageHeader>
      <section className="section container">
        <EventFilters events={allEvents} filters={{ when: period === "upcoming" ? "" : period, q: query, category, price, area, from, to }} />
        {dateRangeError && <p className="auth-error" role="alert">{dateRangeError}</p>}
        <div className="list-heading"><h2>{heading}</h2><p aria-live="polite">{events.length} {events.length === 1 ? "event" : "events"}</p></div>
        {events.length ? <><EventList events={events} now={now} /><p className="today-note list-note">Plans change. Check with the organiser before you head out.</p></> :
          <div className="empty-state"><h3>Nothing matches that</h3><p>Try another day or remove a filter. If you know about something we&apos;ve missed, <Link href="/tell-us?type=event">tell us</Link>.</p></div>}
        {types.length > 0 && <nav className="browse-types" aria-labelledby="types-heading">
          <h2 id="types-heading">Browse by type</h2>
          <div>{types.map(item => <Link key={item.slug} href={`/events/categories/${item.slug}`}>{item.title}</Link>)}</div>
        </nav>}
      </section>
    </>
  );
}
