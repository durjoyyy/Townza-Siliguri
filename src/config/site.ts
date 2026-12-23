import { siliguri } from "./city";

export const siteConfig = {
  name: "Townza",
  description: "Discover local events, food, pubs, weather and news with Townza.",
  url: "https://townza.netlify.app",
  city: siliguri,
  // The sample offers in src/data/offers.ts are kept but hidden until real partners exist.
  showDemoOffers: false,
  navigation: [
    { label: "About Townza", href: "/about" },
    { label: "Contact", href: "/about#contact" },
    { label: "News", href: "/news" },
    { label: "Explore", href: "/explore" },
    { label: "Events", href: "/events" },
    { label: "Tell us", href: "/tell-us" },
    { label: "Saved", href: "/saved" },
    { label: "My Townza", href: "/my-townza" },
    { label: "Privacy", href: "/about#privacy" },
    { label: "Terms", href: "/about#terms" },
  ],
};
