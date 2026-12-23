import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { getLatestNews } from "@/data/repositories";
import { events } from "@/data/events";
import { businesses } from "@/data/businesses";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = [
    "", "/news", "/explore", "/events", "/tell-us", "/about", "/explore/restaurants", "/explore/pubs",
    ...businesses.map(place => `/places/${place.slug}`),
  ].map((path) => ({ url: `${siteConfig.url}${path}`, changeFrequency: "weekly" as const, priority: path === "" ? 1 : 0.7 }));
  const news = getLatestNews().map((article) => ({ url: `${siteConfig.url}/news/${article.slug}`, changeFrequency: "monthly" as const, priority: 0.6 }));
  const calendar = events.map((event) => ({ url: `${siteConfig.url}/events/${event.slug}`, changeFrequency: "daily" as const, priority: 0.7 }));
  return [...base, ...news, ...calendar];
}
