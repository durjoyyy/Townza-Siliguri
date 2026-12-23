import type { Metadata } from "next";
import Link from "next/link";
import { Ticket } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { eventStatus, getEventBySlug } from "@/data/repositories";
import { OptimizedImage } from "@/components/media/OptimizedImage";
import { TrackView } from "@/components/personal/TrackView";
import { SaveButton } from "@/components/personal/SaveButton";
import { CalendarButton } from "@/components/personal/CalendarButton";
import { ShareEventButton } from "@/components/ShareEventButton";
import { getUpcomingEvents } from "@/data/repositories";
import { categoryForEvent } from "@/lib/eventCategories";
import { EventList } from "@/components/EventList";
import { siteConfig } from "@/config/site";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const event = getEventBySlug(slug);
  if (!event) return { title: "Event not found" };
  return { title: event.title, description: event.description, alternates: { canonical: `/events/${event.slug}` } };
}

export default async function EventDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await params;
  const event = getEventBySlug(slug);
  if (!event) notFound();
  const now = new Date();
  const categoryGroup = categoryForEvent(event.category);
  const related = getUpcomingEvents(now)
    .filter(item => item.id !== event.id && (categoryGroup ? categoryGroup.matches.some(category => category === item.category) : item.category === event.category))
    .slice(0, 3);
  const eventUrl = new URL(`/events/${event.slug}`, siteConfig.url).toString();
  const sourceName = event.sourceName ?? new URL(event.sourceUrl).hostname.replace(/^www\./, "");
  const formatMoment = (value: string) => new Intl.DateTimeFormat("en-IN", {
    weekday: "short", day: "numeric", month: "short", ...(value.includes("T") ? { hour: "numeric", minute: "2-digit", hour12: true } : {}), timeZone: "Asia/Kolkata",
  }).format(new Date(value));
  const status = eventStatus(event, now);

  return (
    <>
      <TrackView type="event" id={event.id} slug={event.slug} />
      <PageHeader title={event.title} icon={Ticket} tag={<p className="page-tag">{event.category}</p>}><p>{event.description}</p></PageHeader>
      <section className="section container prose-layout">
        <article>
          <OptimizedImage src={event.coverImage} alt={event.imageAlt} width={760} height={570} priority className="article-cover" />
          <p className="image-note">{event.imageDisclosure} <a href={event.imageSourceUrl} target="_blank" rel="noopener noreferrer">{event.imageCredit}</a>.</p>
          <a className="source-link" href={event.sourceUrl} target="_blank" rel="noopener noreferrer">See it on {sourceName} ↗</a>
          {event.organizerWebsite && <p><a className="text-link" href={event.organizerWebsite} target="_blank" rel="noopener noreferrer">Visit organiser website</a></p>}
          {event.organizerSocialUrl && <p><a className="text-link" href={event.organizerSocialUrl} target="_blank" rel="noopener noreferrer">Organiser social profile</a></p>}
        </article>
        <aside className="detail-sidebar">
          {event.ticketUrl && status !== "past" && status !== "cancelled" && <a className="source-link" href={event.ticketUrl} target="_blank" rel="noopener noreferrer">Get tickets ↗</a>}
          <div className="detail-actions">
            <SaveButton item={{ type: "event", id: event.id, slug: event.slug }} title={event.title} />
            <CalendarButton event={event} eventUrl={eventUrl} />
            <ShareEventButton title={event.title} url={eventUrl} />
          </div>
          <dl>
            {status !== "upcoming" && <div><dt>Status</dt><dd>{{ ongoing: "On now", past: "Ended", cancelled: "Cancelled" }[status]}</dd></div>}
            <div><dt>Starts</dt><dd>{formatMoment(event.startDate)}</dd></div>
            <div><dt>Ends</dt><dd>{formatMoment(event.endDate)}</dd></div>
            <div><dt>Where</dt><dd>{event.address}<br /><a className="text-link" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.address)}`} target="_blank" rel="noopener noreferrer">Open map ↗</a></dd></div>
            <div><dt>Entry</dt><dd>{event.priceLabel ?? "Price not announced"}{event.ageRestriction && `, ages ${event.ageRestriction}`}</dd></div>
          </dl>
          <p className="today-note">{event.verificationStatus === "verified" ? "Confirmed by the organiser." : "Details come from the source page. Check with the organiser before you go."}</p>
        </aside>
      </section>
      {related.length > 0 && <section className="section container recent-section"><div className="section-heading"><h2>More {categoryGroup?.title ?? "events"}</h2><Link className="text-link" href="/events">All events</Link></div><EventList events={related} now={now} /></section>}
    </>
  );
}
