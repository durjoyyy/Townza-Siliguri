import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight } from "lucide-react";
import { BusinessGrid } from "@/components/BusinessGrid";
import { Conditions, ConditionsLoading } from "@/components/today/Conditions";
import { DailyBrief } from "@/components/today/DailyBrief";
import { HowItWorks } from "@/components/today/HowItWorks";
import { StationBoard, ToyTrain } from "@/components/today/StationBoard";
import { WhatsOn } from "@/components/today/WhatsOn";
import { cityProfiles } from "@/config/cityProfiles";
import { getFeaturedBusinesses, getLatestNews, getPubs, getUpcomingEvents } from "@/data/repositories";
import { cityCoaches } from "@/lib/cityCoaches";
import { getLocalCityNews } from "@/lib/curation/cityNews";
import { makeDailyBrief } from "@/lib/dailyBrief";
import { makeNewsFeed } from "@/lib/newsFeed";
import { getSelectedCity } from "@/lib/selectedCity";
import { makeTicket } from "@/lib/whatsOn";

export async function generateMetadata(): Promise<Metadata> {
  const city = await getSelectedCity();
  return {
    title: { absolute: `${city.name} today | Townza` },
    description: `Discover events, food, pubs, weather and local news in ${city.name} with Townza.`,
    alternates: { canonical: "/" },
  };
}

export default async function Home() {
  await connection();
  const city = await getSelectedCity();
  const now = new Date();
  const inCity = (item: { city: string }) => item.city.toLowerCase() === city.name.toLowerCase();
  const { items, error: newsError } = await getLocalCityNews(city.slug, now);
  const feed = makeNewsFeed(city.slug, getLatestNews(), items, now);
  const tickets = getUpcomingEvents(now).filter(inCity).map(event => makeTicket(event, now, city.timeZone));
  const places = [...getFeaturedBusinesses(), ...getPubs().filter(place => !place.isFeatured)].filter(inCity).slice(0, 4);
  const date = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: city.timeZone }).format(now);

  return (
    <div className="today">
      <div className="container today-top">
        <StationBoard name={city.name} scripts={cityProfiles[city.slug].scripts} date={date} count={tickets.length} />
        <Suspense fallback={<ConditionsLoading />}><Conditions city={city} /></Suspense>
      </div>
      <ToyTrain city={city.name} coaches={cityCoaches(city.name, tickets.length, feed.length)} />
      {newsError && <p className="container curation-error" role="alert">{newsError}</p>}
      <WhatsOn tickets={tickets} />
      <DailyBrief items={makeDailyBrief(feed, now, city.timeZone)} timeZone={city.timeZone} />
      {places.length > 0 && <section className="container today-section home-places" aria-labelledby="places-heading">
        <div className="today-heading">
          <h2 id="places-heading">Eat first, plan later</h2>
          <div className="today-links">
            <Link className="today-more" href="/explore/restaurants">Restaurants <ArrowRight size={18} aria-hidden="true" /></Link>
            <Link className="today-more" href="/explore/pubs">Pubs <ArrowRight size={18} aria-hidden="true" /></Link>
          </div>
        </div>
        <BusinessGrid places={places} />
      </section>}
      {city.slug === "siliguri" && <section className="container today-section city-facts" aria-labelledby="city-facts-heading">
        <div className="city-facts-heading">
          <p>Little things, big stories</p>
          <h2 id="city-facts-heading">Siliguri &amp; beyond</h2>
          <span>A few things to know about our corner of the world.</span>
        </div>
        <ul>
          <li>
            <span className="city-fact-number" aria-hidden="true">01</span>
            <h3>A railway with a story</h3>
            <p>The Darjeeling Himalayan Railway opened in 1881 and connects New Jalpaiguri to Darjeeling. It&apos;s part of a UNESCO World Heritage site.</p>
            <a href="https://whc.unesco.org/en/list/944/" target="_blank" rel="noopener noreferrer">Source: UNESCO <span aria-hidden="true">↗</span></a>
          </li>
          <li>
            <span className="city-fact-number" aria-hidden="true">02</span>
            <h3>Tea country next door</h3>
            <p>Darjeeling district is known for its distinctive muscatel-flavoured tea, grown in the hills north of Siliguri.</p>
            <a href="https://darjeeling.gov.in/about-district/" target="_blank" rel="noopener noreferrer">Source: Darjeeling district <span aria-hidden="true">↗</span></a>
          </li>
          <li>
            <span className="city-fact-number" aria-hidden="true">03</span>
            <h3>A museum on campus</h3>
            <p>The University of North Bengal has its own AKM Heritage Museum, alongside its library and academic buildings.</p>
            <a href="https://www.nbu.ac.in/" target="_blank" rel="noopener noreferrer">Source: University of North Bengal <span aria-hidden="true">↗</span></a>
          </li>
        </ul>
      </section>}
      <HowItWorks city={city.name} />
      <section className="shout">
        <div className="container shout-inner">
          <h2>Know something happening? Tell us.</h2>
          <div>
            <p>A gig, a mela, a closed road, your new café. If it&apos;s in {city.name}, it belongs here, and listing is free.</p>
            <div className="shout-actions">
              <Link className="shout-primary" href="/tell-us?type=event">Send a tip</Link>
              <Link href="/tell-us?type=place">List my place</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
