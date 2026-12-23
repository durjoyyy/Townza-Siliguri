import { Cloud, CloudFog, CloudLightning, CloudRain, CloudSnow, Moon, Sun, Wind } from "lucide-react";
import type { CurationCity } from "@/config/curationCities";
import { getCityConditions, type Sky } from "@/lib/cityConditions";

const skyIcons: Record<Sky, typeof Sun> = {
  clear: Sun, cloudy: Cloud, fog: CloudFog, rain: CloudRain, storm: CloudLightning, snow: CloudSnow,
};

export async function Conditions({ city }: { city: CurationCity }) {
  const { weather, air } = await getCityConditions(city.slug, city.timeZone);
  const Icon = !weather ? Cloud : weather.sky === "clear" && !weather.isDay ? Moon : skyIcons[weather.sky];
  const wet = weather && ["rain", "storm", "snow"].includes(weather.sky);

  return (
    <div className="conditions">
      <section className="weather-tile" data-sky={!weather?.isDay && weather ? "night" : wet ? "wet" : "day"} aria-label={`Weather in ${city.name}`}>
        {weather ? <>
          <div className="weather-now">
            <p className="weather-temp">{weather.temperature}°</p>
            <Icon size={64} strokeWidth={2.2} aria-hidden="true" />
          </div>
          <h2>{weather.headline}</h2>
          <p>{weather.label}, feels like {weather.feelsLike}°</p>
          <dl>
            <div><dt>High</dt><dd>{weather.high}°</dd></div>
            <div><dt>Low</dt><dd>{weather.low}°</dd></div>
            {weather.rainChance !== null && <div><dt>Rain</dt><dd>{weather.rainChance}%</dd></div>}
            {weather.sunset && <div><dt>Sunset</dt><dd>{weather.sunset}</dd></div>}
          </dl>
        </> : <><Icon size={48} aria-hidden="true" /><h2>No weather right now</h2><p>The forecast didn&apos;t load. Refresh in a few minutes.</p></>}
      </section>
      <section className="air-tile" data-level={air?.level ?? "unknown"} aria-label={`Air quality in ${city.name}`}>
        {air ? <>
          <div className="air-reading"><Wind size={22} aria-hidden="true" /><span>AQI</span><strong>{air.aqi}</strong></div>
          <div className="air-copy">
            <h2>{air.label}</h2>
            <p>{air.advice}</p>
            <div className="air-scale" aria-hidden="true"><i style={{ left: `${Math.min(air.aqi / 300, 1) * 100}%` }} /></div>
          </div>
        </> : <div className="air-copy"><h2>No AQI right now</h2><p>The air reading didn&apos;t load.</p></div>}
      </section>
      <p className="conditions-source">
        {weather?.observedAt && `Updated ${weather.observedAt}. `}US AQI scale, estimated by model. Data: <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo</a>
      </p>
    </div>
  );
}

export function ConditionsLoading() {
  return <div className="conditions" role="status" aria-label="Loading weather and air quality">
    <div className="weather-tile conditions-loading" data-sky="day" /><div className="air-tile conditions-loading" data-level="unknown" />
  </div>;
}
