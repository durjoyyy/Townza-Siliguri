import { cityProfiles } from "../config/cityProfiles";
import type { CurationCitySlug } from "../config/curationCities";

export type Sky = "clear" | "cloudy" | "fog" | "rain" | "storm" | "snow";

export type Weather = {
  temperature: number;
  feelsLike: number;
  high: number;
  low: number;
  rainChance: number | null;
  sunset: string;
  observedAt: string;
  isDay: boolean;
  sky: Sky;
  label: string;
  headline: string;
};

export type AirQuality = {
  aqi: number;
  level: "good" | "moderate" | "sensitive" | "unhealthy" | "very-unhealthy" | "hazardous";
  label: string;
  advice: string;
};

type Json = Record<string, unknown>;

function record(value: unknown): Json {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? value as Json : {};
}

function number(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function first(value: unknown): unknown {
  return Array.isArray(value) ? value[0] : undefined;
}

// The API returns city-local times without an offset, such as 2026-12-23T16:49.
function clock(value: unknown): string {
  const match = typeof value === "string" ? /T(\d{2}):(\d{2})/.exec(value) : null;
  if (!match) return "";
  const hour = Number(match[1]);
  return `${hour % 12 || 12}:${match[2]} ${hour < 12 ? "am" : "pm"}`;
}

// WMO weather interpretation codes.
function describeSky(code: number): { sky: Sky; label: string } {
  if (code === 0) return { sky: "clear", label: "Clear sky" };
  if (code <= 2) return { sky: "clear", label: "Mostly clear" };
  if (code === 3) return { sky: "cloudy", label: "Cloudy" };
  if (code <= 48) return { sky: "fog", label: "Foggy" };
  if (code <= 57) return { sky: "rain", label: "Drizzle" };
  if (code <= 67) return { sky: "rain", label: "Rain" };
  if (code <= 77) return { sky: "snow", label: "Snow" };
  if (code <= 82) return { sky: "rain", label: "Showers" };
  if (code <= 86) return { sky: "snow", label: "Snow showers" };
  return { sky: "storm", label: "Thunderstorm" };
}

function weatherHeadline(feelsLike: number, sky: Sky, rainChance: number | null): string {
  if (sky === "storm") return "Stay-inside weather";
  if (sky === "rain" || (rainChance ?? 0) >= 60) return "Umbrella weather";
  if (feelsLike < 12) return "Two-layers weather";
  if (feelsLike < 20) return "Hoodie weather";
  if (feelsLike < 28) return "Go-outside weather";
  if (feelsLike < 35) return "Cold-drink weather";
  return "Find-some-shade weather";
}

export function parseWeather(payload: unknown): Weather | null {
  const current = record(record(payload).current);
  const daily = record(record(payload).daily);
  const temperature = number(current.temperature_2m);
  const code = number(current.weather_code);
  const high = number(first(daily.temperature_2m_max));
  const low = number(first(daily.temperature_2m_min));
  if (temperature === null || code === null || high === null || low === null) return null;
  const feelsLike = number(current.apparent_temperature) ?? temperature;
  const rainChance = number(first(daily.precipitation_probability_max));
  const { sky, label } = describeSky(code);
  return {
    temperature: Math.round(temperature),
    feelsLike: Math.round(feelsLike),
    high: Math.round(high),
    low: Math.round(low),
    rainChance,
    sunset: clock(first(daily.sunset)),
    observedAt: clock(current.time),
    isDay: current.is_day !== 0,
    sky,
    label,
    headline: weatherHeadline(feelsLike, sky, rainChance),
  };
}

export function parseAirQuality(payload: unknown): AirQuality | null {
  const value = number(record(record(payload).current).us_aqi);
  if (value === null || value < 0) return null;
  const aqi = Math.round(value);
  if (aqi <= 50) return { aqi, level: "good", label: "Good", advice: "Clean air. Get out there." };
  if (aqi <= 100) return { aqi, level: "moderate", label: "Moderate", advice: "Fine for most people." };
  if (aqi <= 150) return { aqi, level: "sensitive", label: "Unhealthy for some", advice: "Asthma or allergies? Take it easy outside." };
  if (aqi <= 200) return { aqi, level: "unhealthy", label: "Unhealthy", advice: "Cut down on long outdoor workouts." };
  if (aqi <= 300) return { aqi, level: "very-unhealthy", label: "Very unhealthy", advice: "Keep outdoor time short." };
  return { aqi, level: "hazardous", label: "Hazardous", advice: "Stay indoors if you can." };
}

async function getJson(url: string): Promise<unknown> {
  const response = await fetch(url, { next: { revalidate: 900 }, signal: AbortSignal.timeout(6_000) });
  if (!response.ok) throw new Error(`Conditions service returned HTTP ${response.status}.`);
  return response.json();
}

export async function getCityConditions(city: CurationCitySlug, timeZone: string): Promise<{
  weather: Weather | null;
  air: AirQuality | null;
}> {
  const { latitude, longitude } = cityProfiles[city];
  const place = `latitude=${latitude}&longitude=${longitude}&timezone=${encodeURIComponent(timeZone)}`;
  const [weather, air] = await Promise.allSettled([
    getJson(`https://api.open-meteo.com/v1/forecast?${place}&current=temperature_2m,apparent_temperature,is_day,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunset&forecast_days=1`),
    getJson(`https://air-quality-api.open-meteo.com/v1/air-quality?${place}&current=us_aqi`),
  ]);
  if (weather.status === "rejected") console.error("Could not load city weather", weather.reason);
  if (air.status === "rejected") console.error("Could not load city air quality", air.reason);
  return {
    weather: weather.status === "fulfilled" ? parseWeather(weather.value) : null,
    air: air.status === "fulfilled" ? parseAirQuality(air.value) : null,
  };
}
