import { getPubs, getRestaurants } from "../data/repositories";

export type Coach = { label: string; href: string; count: string };

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

export function cityCoaches(cityName: string, eventCount: number, newsCount: number): Coach[] {
  const inCity = (place: { city: string }) => place.city.toLowerCase() === cityName.toLowerCase();
  return [
    { label: "News", href: "/news", count: plural(newsCount, "story", "stories") },
    { label: "Pubs", href: "/explore/pubs", count: plural(getPubs().filter(inCity).length, "spot", "spots") },
    { label: "Food", href: "/explore/restaurants", count: plural(getRestaurants().filter(inCity).length, "spot", "spots") },
    { label: "Events", href: "/events", count: `${eventCount} on` },
  ];
}
