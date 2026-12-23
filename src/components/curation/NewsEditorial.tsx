import type { CurationCity } from "@/config/curationCities";
import { RefreshCityButton } from "./RefreshCityButton";

export function NewsEditorial({ city, lastRefreshedAt, providerLabel, providerError }: {
  city: CurationCity;
  lastRefreshedAt: string | null;
  providerLabel: string;
  providerError: string | null;
}) {
  const date = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: city.timeZone });

  return <details className="news-editorial">
    <summary>Update local news · {city.name}</summary>
    <div className="news-editorial-content">
      <p>Development only. AI summaries appear without manual review and may contain errors. Read the original source for details.</p>
      <RefreshCityButton city={city.slug} providerLabel={providerLabel} providerError={providerError} />
      {lastRefreshedAt && <p>Last successful refresh: {date.format(new Date(lastRefreshedAt))}</p>}
    </div>
  </details>;
}
