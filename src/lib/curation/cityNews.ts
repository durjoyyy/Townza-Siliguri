import type { CurationCitySlug } from "@/config/curationCities";
import type { StoredCurationNews } from "./database";

export async function getLocalCityNews(city: CurationCitySlug, now: Date): Promise<{
  items: StoredCurationNews[];
  lastRefreshedAt: string | null;
  error: string | null;
}> {
  if (process.env.NODE_ENV !== "development") return { items: [], lastRefreshedAt: null, error: null };
  try {
    const { getLastRefreshAt, getRecentCurationNews } = await import("./database");
    const since = new Date(now.getTime() - 72 * 60 * 60 * 1000).toISOString();
    return { items: getRecentCurationNews(city, since), lastRefreshedAt: getLastRefreshAt(city), error: null };
  } catch (error) {
    console.error("Could not read the local city curation database", error);
    return { items: [], lastRefreshedAt: null, error: "The local SQLite database could not be opened. Check the local server output." };
  }
}
