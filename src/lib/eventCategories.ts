export const eventCategories = [
  { slug: "music-nightlife", title: "Music & Nightlife", matches: ["Music", "Nightlife"] },
  { slug: "festivals", title: "Festivals", matches: ["Festival", "Food and Culture"] },
  { slug: "sports", title: "Sports", matches: ["Sports"] },
  { slug: "workshops", title: "Workshops", matches: ["Workshop"] },
  { slug: "exhibitions", title: "Exhibitions", matches: ["Exhibition"] },
  { slug: "food-dining", title: "Food & Dining", matches: ["Food and Culture"] },
  { slug: "college-events", title: "College Events", matches: ["College"] },
  { slug: "community", title: "Community", matches: ["Community", "Markets", "Literature"] },
  { slug: "business-networking", title: "Business & Networking", matches: ["Business"] },
  { slug: "family-kids", title: "Family & Kids", matches: ["Family"] },
] as const;

export function categoryForEvent(category: string) {
  return eventCategories.find(item => item.matches.some(match => match === category));
}
