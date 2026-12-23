export const discoveryCategories = [
  {
    title: "Restaurants",
    description: "Find a table worth sharing",
    href: "/explore/restaurants",
    image: "/images/categories/restaurants-food.jpg",
  },
  {
    title: "Pubs",
    description: "Find your kind of night",
    href: "/explore/pubs",
    image: "/images/categories/pub-interior.jpg",
  },
  {
    title: "Events",
    description: "See what's on around town",
    href: "/events",
    image: "/images/events/music-festival-crowd.jpg",
  },
  {
    title: "News",
    description: "Stay close to what's happening",
    href: "/news",
    image: "/images/city/sevoke-river.jpg",
  },
] as const;

export const mainLinks = [
  { label: "Today", href: "/" },
  { label: "Events", href: "/events" },
  { label: "Food", href: "/explore/restaurants" },
  { label: "Pubs", href: "/explore/pubs" },
  { label: "News", href: "/news" },
];
