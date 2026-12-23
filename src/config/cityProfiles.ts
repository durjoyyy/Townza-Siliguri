import type { CurationCitySlug } from "./curationCities";

type CityProfile = {
  latitude: number;
  longitude: number;
  scripts?: { bengali: string; devanagari: string };
};

export const cityProfiles: Record<CurationCitySlug, CityProfile> = {
  siliguri: { latitude: 26.7271, longitude: 88.3953, scripts: { bengali: "শিলিগুড়ি", devanagari: "सिलीगुड़ी" } },
  bengaluru: { latitude: 12.9716, longitude: 77.5946 },
  kolkata: { latitude: 22.5726, longitude: 88.3639, scripts: { bengali: "কলকাতা", devanagari: "कोलकाता" } },
  delhi: { latitude: 28.6139, longitude: 77.209 },
  mumbai: { latitude: 19.076, longitude: 72.8777 },
  hyderabad: { latitude: 17.385, longitude: 78.4867 },
  chennai: { latitude: 13.0827, longitude: 80.2707 },
  guwahati: { latitude: 26.1445, longitude: 91.7362 },
  jalpaiguri: { latitude: 26.5167, longitude: 88.7333, scripts: { bengali: "জলপাইগুড়ি", devanagari: "जलपाईगुड़ी" } },
};
