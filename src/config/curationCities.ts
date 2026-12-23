export const curationCities = [
  {
    slug: "siliguri",
    name: "Siliguri",
    timeZone: "Asia/Kolkata",
    aliases: ["siliguri"],
  },
  {
    slug: "bengaluru",
    name: "Bengaluru",
    timeZone: "Asia/Kolkata",
    aliases: ["bengaluru", "bangalore"],
  },
  {
    slug: "kolkata",
    name: "Kolkata",
    timeZone: "Asia/Kolkata",
    aliases: ["kolkata", "calcutta"],
  },
  {
    slug: "delhi",
    name: "Delhi",
    timeZone: "Asia/Kolkata",
    aliases: ["delhi", "new delhi"],
  },
  {
    slug: "mumbai",
    name: "Mumbai",
    timeZone: "Asia/Kolkata",
    aliases: ["mumbai", "bombay"],
  },
  {
    slug: "hyderabad",
    name: "Hyderabad",
    timeZone: "Asia/Kolkata",
    aliases: ["hyderabad"],
  },
  {
    slug: "chennai",
    name: "Chennai",
    timeZone: "Asia/Kolkata",
    aliases: ["chennai", "madras"],
  },
  {
    slug: "guwahati",
    name: "Guwahati",
    timeZone: "Asia/Kolkata",
    aliases: ["guwahati", "gauhati"],
  },
  {
    slug: "jalpaiguri",
    name: "Jalpaiguri",
    timeZone: "Asia/Kolkata",
    aliases: ["jalpaiguri"],
  },
] as const;

export type CurationCity = (typeof curationCities)[number];
export type CurationCitySlug = CurationCity["slug"];

// Launch one city at a time: add a slug here to make a configured city selectable.
export const liveCitySlugs: readonly CurationCitySlug[] = ["siliguri"];
export const liveCities = curationCities.filter(city => liveCitySlugs.includes(city.slug));

export function getLiveCity(value: unknown): CurationCity | undefined {
  return liveCities.find(city => city.slug === value);
}

export function getCurationCity(value: unknown): CurationCity | undefined {
  if (typeof value !== "string") return undefined;
  return curationCities.find(city => city.slug === value);
}
