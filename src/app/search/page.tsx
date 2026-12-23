import { SearchResults } from "@/components/personal/SearchExperience";
import Link from "next/link";
import { Search } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { getSelectedCity } from "@/lib/selectedCity";
export const metadata = { title: "Search" };
export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const { q } = await searchParams;
  const city = await getSelectedCity();
  const query = (Array.isArray(q) ? q[0] : q)?.trim().slice(0, 150) ?? "";
  return <><PageHeader title={`Search ${city.name}`} icon={Search}><p>Find a place, an event or a story.</p></PageHeader>
    {city.slug === "siliguri" ? <SearchResults initial={query} /> :
      <section className="section container"><p className="empty-state">Search is not available for {city.name} yet.</p><Link className="text-link" href="/news">Browse {city.name} news</Link></section>}</>;
}
