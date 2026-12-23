import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { MapPinned } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { BusinessGrid } from "@/components/BusinessGrid";
import { CitySearch } from "@/components/CitySearch";
import { ToyTrain } from "@/components/today/StationBoard";
import { getFeaturedBusinesses, getLatestNews, getPubs, getUpcomingEvents, searchCity } from "@/data/repositories";
import { cityCoaches } from "@/lib/cityCoaches";
import { getLocalCityNews } from "@/lib/curation/cityNews";
import { makeNewsFeed } from "@/lib/newsFeed";
import { getSelectedCity } from "@/lib/selectedCity";

export const metadata: Metadata = { title: "Explore", description: "Food, pubs, events and news in your city." };

export default async function ExplorePage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  await connection();
  const { q } = await searchParams;
  const city = await getSelectedCity();
  const now = new Date();
  const query = (Array.isArray(q) ? q[0] : q)?.trim() ?? "";
  const searchable = city.slug === "siliguri";
  const results = searchable ? searchCity(query) : [];
  const inCity = (item: { city: string }) => item.city.toLowerCase() === city.name.toLowerCase();
  const { items } = await getLocalCityNews(city.slug, now);
  const feed = makeNewsFeed(city.slug, getLatestNews(), items, now);
  const places = [...getFeaturedBusinesses(), ...getPubs().filter(place => !place.isFeatured)].filter(inCity).slice(0, 4);

  return (
    <div className="today">
      <PageHeader title="Where to?" icon={MapPinned}>
        <p>Pick a coach, or search for a place, event or story in {city.name}.</p>
        {searchable && <CitySearch key={query} query={query} />}
      </PageHeader>
      <div className="explore-train"><ToyTrain city={city.name} coaches={cityCoaches(city.name, getUpcomingEvents(now).filter(inCity).length, feed.length)} /></div>
      <section className="section container home-places">
        {query && searchable && <div className="results">
          <h2>Results for “{query}”</h2>
          {results.length ? <ul>{results.map(result => (
            <li key={result.href}><Link href={result.href}>{result.title}<span>{result.type}</span></Link></li>
          ))}</ul> : <p className="empty-state">No matches. Try a different name or pick a coach above.</p>}
          <Link className="text-link" href="/explore">Clear search</Link>
        </div>}
        {places.length > 0 && <><div className="list-heading"><h2>Start with these</h2></div><BusinessGrid places={places} /></>}
      </section>
    </div>
  );
}
