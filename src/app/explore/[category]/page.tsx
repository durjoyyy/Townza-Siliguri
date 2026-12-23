import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Martini, Utensils } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { BusinessGrid } from "@/components/BusinessGrid";
import { DirectoryFilters } from "@/components/DirectoryFilters";
import { readFilters, type DirectoryQuery } from "@/lib/directoryFilters";
import { getPubs, getRestaurants } from "@/data/repositories";
import { getSelectedCity } from "@/lib/selectedCity";

const categoryDetails = {
  restaurants: {
    title: "Restaurants",
    description: "Discover local places to eat.",
  },
  pubs: {
    title: "Pubs",
    description: "Find a place for an evening out.",
  },
} as const;

function getCategoryDetails(category: string) {
  if (category === "restaurants") return categoryDetails.restaurants;
  if (category === "pubs") return categoryDetails.pubs;
  return undefined;
}

export function generateStaticParams() {
  return Object.keys(categoryDetails).map((category) => ({ category }));
}

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const { category } = await params;
  const details = getCategoryDetails(category);
  return details
    ? { title: details.title, description: details.description }
    : { title: "Explore" };
}

export default async function CategoryPage({ params, searchParams }: {
  params: Promise<{ category: string }>;
  searchParams: Promise<DirectoryQuery>;
}) {
  const { category } = await params;
  const details = getCategoryDetails(category);
  if (!details) notFound();
  const city = await getSelectedCity();
  const directory = (category === "pubs" ? getPubs() : getRestaurants())
    .filter(place => place.city.toLowerCase() === city.name.toLowerCase());
  const filters = readFilters(await searchParams);
  const features = directory.flatMap(place => place.categories).filter(value =>
    /family|vegetarian|cafe|fine dining|buffet|rooftop|live music|dj|cocktail|resto.bar/i.test(value)
  );
  const places = directory.filter(place =>
    (!filters.category || place.categories.includes(filters.category)) &&
    (!filters.feature || place.categories.includes(filters.feature)) &&
    (!filters.area || place.area === filters.area) &&
    [place.name, place.area, place.address, ...place.categories].some(value =>
      value.toLowerCase().includes(filters.query.toLowerCase())
    )
  );

  return (
    <>
      <PageHeader title={`${details.title} in ${city.name}`} icon={category === "pubs" ? Martini : Utensils}>
        <p>{category === "pubs" ? "Bars, clubs and rooftops for a night out." : "From Bengali kitchens and dhabas to buffets and pan-Asian."} Tap a place for its address, map and details.</p>
      </PageHeader>
      <section className="section container">
        <DirectoryFilters path={`/explore/${category}`} options={directory.flatMap(place => place.categories)} features={features} areas={directory.map(place => place.area)}
          filters={{ q: filters.query, category: filters.category, feature: filters.feature, area: filters.area }} />
        <p className="list-count" aria-live="polite">{places.length} {places.length === 1 ? "place" : "places"}</p>
        {places.length ? <BusinessGrid places={places} eager /> : <p className="empty-state">{directory.length ? "No places match. Try another area or clear the filters." : `No ${details.title.toLowerCase()} are listed for ${city.name} yet.`}</p>}
        <div className="list-foot">
          <p>Run a place in {city.name}? <Link className="text-link" href="/tell-us?type=place">List it for free</Link></p>
          <Link className="text-link" href={category === "pubs" ? "/explore/restaurants" : "/explore/pubs"}>{category === "pubs" ? "See restaurants" : "See pubs"}</Link>
        </div>
      </section>
    </>
  );
}
