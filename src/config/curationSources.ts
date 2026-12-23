import type { CurationCitySlug } from "./curationCities";

export type CurationFeedSource = {
  id: string;
  city: CurationCitySlug;
  name: string;
  feedUrl: string;
  feedHosts: readonly string[];
  articleHosts: readonly string[];
};

export const curationSources: readonly CurationFeedSource[] = [
  {
    id: "siliguri-times",
    city: "siliguri",
    name: "Siliguri Times",
    feedUrl: "https://admin.siliguritimes.com/feed/",
    feedHosts: ["admin.siliguritimes.com"],
    articleHosts: ["admin.siliguritimes.com", "siliguritimes.com"],
  },
  {
    id: "indian-express-bengaluru",
    city: "bengaluru",
    name: "The Indian Express",
    feedUrl: "https://indianexpress.com/section/cities/bangalore/feed/",
    feedHosts: ["indianexpress.com"],
    articleHosts: ["indianexpress.com", "www.indianexpress.com"],
  },
  {
    id: "the-hindu-bengaluru",
    city: "bengaluru",
    name: "The Hindu",
    feedUrl: "https://www.thehindu.com/news/cities/bangalore/?service=rss",
    feedHosts: ["www.thehindu.com"],
    articleHosts: ["www.thehindu.com"],
  },
  {
    id: "indian-express-kolkata",
    city: "kolkata",
    name: "The Indian Express",
    feedUrl: "https://indianexpress.com/section/cities/kolkata/feed/",
    feedHosts: ["indianexpress.com"],
    articleHosts: ["indianexpress.com", "www.indianexpress.com"],
  },
  {
    id: "the-hindu-kolkata",
    city: "kolkata",
    name: "The Hindu",
    feedUrl: "https://www.thehindu.com/news/cities/kolkata/?service=rss",
    feedHosts: ["www.thehindu.com"],
    articleHosts: ["www.thehindu.com"],
  },
  {
    id: "indian-express-delhi",
    city: "delhi",
    name: "The Indian Express",
    feedUrl: "https://indianexpress.com/section/cities/delhi/feed/",
    feedHosts: ["indianexpress.com"],
    articleHosts: ["indianexpress.com", "www.indianexpress.com"],
  },
  {
    id: "the-hindu-delhi",
    city: "delhi",
    name: "The Hindu",
    feedUrl: "https://www.thehindu.com/news/cities/Delhi/?service=rss",
    feedHosts: ["www.thehindu.com"],
    articleHosts: ["www.thehindu.com"],
  },
  {
    id: "indian-express-mumbai",
    city: "mumbai",
    name: "The Indian Express",
    feedUrl: "https://indianexpress.com/section/cities/mumbai/feed/",
    feedHosts: ["indianexpress.com"],
    articleHosts: ["indianexpress.com", "www.indianexpress.com"],
  },
  {
    id: "the-hindu-mumbai",
    city: "mumbai",
    name: "The Hindu",
    feedUrl: "https://www.thehindu.com/news/cities/mumbai/?service=rss",
    feedHosts: ["www.thehindu.com"],
    articleHosts: ["www.thehindu.com"],
  },
  {
    id: "indian-express-hyderabad",
    city: "hyderabad",
    name: "The Indian Express",
    feedUrl: "https://indianexpress.com/section/cities/hyderabad/feed/",
    feedHosts: ["indianexpress.com"],
    articleHosts: ["indianexpress.com", "www.indianexpress.com"],
  },
  {
    id: "the-hindu-hyderabad",
    city: "hyderabad",
    name: "The Hindu",
    feedUrl: "https://www.thehindu.com/news/cities/Hyderabad/?service=rss",
    feedHosts: ["www.thehindu.com"],
    articleHosts: ["www.thehindu.com"],
  },
  {
    id: "indian-express-chennai",
    city: "chennai",
    name: "The Indian Express",
    feedUrl: "https://indianexpress.com/section/cities/chennai/feed/",
    feedHosts: ["indianexpress.com"],
    articleHosts: ["indianexpress.com", "www.indianexpress.com"],
  },
  {
    id: "the-hindu-chennai",
    city: "chennai",
    name: "The Hindu",
    feedUrl: "https://www.thehindu.com/news/cities/chennai/?service=rss",
    feedHosts: ["www.thehindu.com"],
    articleHosts: ["www.thehindu.com"],
  },
  {
    id: "assam-tribune-guwahati",
    city: "guwahati",
    name: "The Assam Tribune",
    feedUrl: "https://assamtribune.com/guwahati/feed",
    feedHosts: ["assamtribune.com"],
    articleHosts: ["assamtribune.com"],
  },
  {
    id: "siliguri-times-jalpaiguri",
    city: "jalpaiguri",
    name: "Siliguri Times",
    feedUrl: "https://admin.siliguritimes.com/category/news/jalpaiguri/feed/",
    feedHosts: ["admin.siliguritimes.com"],
    articleHosts: ["admin.siliguritimes.com", "siliguritimes.com"],
  },
  {
    id: "siliguri-times-jalpaiguri-regional",
    city: "jalpaiguri",
    name: "Siliguri Times",
    feedUrl: "https://admin.siliguritimes.com/feed/",
    feedHosts: ["admin.siliguritimes.com"],
    articleHosts: ["admin.siliguritimes.com", "siliguritimes.com"],
  },
];

