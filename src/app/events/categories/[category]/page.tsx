import type { Metadata } from "next";
import Link from "next/link";
import { Ticket } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { notFound } from "next/navigation";
import { EventList } from "@/components/EventList";
import { getUpcomingEvents } from "@/data/repositories";
import { eventCategories } from "@/lib/eventCategories";
import { getSelectedCity } from "@/lib/selectedCity";

type CategoryParams = { params: Promise<{ category: string }> };

export async function generateMetadata({ params }: CategoryParams): Promise<Metadata> {
  const { category: slug } = await params;
  const category = eventCategories.find(item => item.slug === slug);
  return category
    ? { title: category.title, description: `${category.title} events and activities in your city.` }
    : { title: "Event category not found" };
}

export default async function EventCategoryPage({ params }: CategoryParams) {
  const { category: slug } = await params;
  const category = eventCategories.find(item => item.slug === slug);
  if (!category) notFound();
  const city = await getSelectedCity();
  const now = new Date();
  const events = getUpcomingEvents(now).filter(event => event.city.toLowerCase() === city.name.toLowerCase() && category.matches.some(match => match === event.category));

  return <>
    <PageHeader title={category.title} icon={Ticket}><p>Find upcoming {category.title.toLowerCase()} around {city.name}.</p><Link className="category-back-link text-link" href="/events">← All events</Link></PageHeader>
    <section className="section container">
      {events.length ? <EventList events={events} now={now} /> : <p className="empty-state">No upcoming events in this category are listed right now. Check back soon or browse all events.</p>}
    </section>
  </>;
}
