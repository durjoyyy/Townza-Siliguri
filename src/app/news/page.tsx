import type { Metadata } from "next";
import Link from "next/link";
import { Newspaper } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { NewsFeed } from "@/components/NewsFeed";
import { NewsEditorial } from "@/components/curation/NewsEditorial";
import { getLatestNews } from "@/data/repositories";
import { getSelectedCity } from "@/lib/selectedCity";
import { makeNewsFeed } from "@/lib/newsFeed";
import { curationProviderStatus } from "@/lib/curation/provider";
import { getLocalCityNews } from "@/lib/curation/cityNews";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Local News", description: "Local news with links to the original reporting." };

export default async function NewsPage({ searchParams }: { searchParams: Promise<{ category?: string | string[] }> }) {
  const city = await getSelectedCity();
  const params = await searchParams;
  const category = (Array.isArray(params.category) ? params.category[0] : params.category)?.trim() ?? "";
  const isDevelopment = process.env.NODE_ENV === "development";
  const now = new Date();
  const { items, lastRefreshedAt, error: databaseError } = await getLocalCityNews(city.slug, now);
  const feed = makeNewsFeed(city.slug, getLatestNews(), items, now);
  const categories = [...new Set(feed.map(item => item.category))].sort();
  const visible = feed.filter(item => !category || item.category === category);
  const provider = isDevelopment ? curationProviderStatus() : null;

  return (
    <>
      <PageHeader title={`${city.name} news`} icon={Newspaper}>
        <p>Stories from {city.name}, with links to the original reporting.</p>
        <p>AI summaries may contain errors. Read the original source for details.</p>
      </PageHeader>
      <section className="section container news-page">
        {databaseError && <p className="curation-error" role="alert">{databaseError}</p>}
        {(categories.length > 0 || category) && <nav className="news-categories" aria-label="Filter news by category">
          <Link href="/news" aria-current={!category ? "page" : undefined}>All</Link>
          {categories.map(option => <Link key={option} href={`/news?category=${encodeURIComponent(option)}`} aria-current={category === option ? "page" : undefined}>{option}</Link>)}
        </nav>}
        <p className="news-count" aria-live="polite">{visible.length} {visible.length === 1 ? "story" : "stories"}</p>
        {visible.length ? <NewsFeed items={visible} timeZone={city.timeZone} /> :
          <p className="empty-state">{category ? "No stories match this category. Choose All to see other stories." : `No published stories for ${city.name} are available right now.`}</p>}
        {provider && <NewsEditorial key={city.slug} city={city} lastRefreshedAt={lastRefreshedAt} providerLabel={provider.label} providerError={provider.error} />}
      </section>
    </>
  );
}
