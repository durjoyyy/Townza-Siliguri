import type { Offer } from "../types/content";

export const offers: Offer[] = [
  {
    id: "demo-weekday", slug: "weekday-dining", status: "demo", isSponsored: false,
    title: "Weekday Dining Special", businessName: "Punjabi Kadhai",
    description: "A sample weekday lunch pairing a main dish with bread and a side.",
    coverImage: "/images/offers/weekday-dining.webp", imageAlt: "Dal makhani, rice and sides",
    terms: "Illustrates a weekday menu only. No meal or price is guaranteed.",
  },
  {
    id: "demo-group", slug: "group-dining", status: "demo", isSponsored: false,
    title: "Group Dining Special", businessName: "Barbeque Nation",
    description: "An example of how a group buffet promotion could appear.",
    coverImage: "/images/offers/group-dining.webp", imageAlt: "People serving themselves at a buffet",
    terms: "No reservation, buffet access or group benefit is included.",
  },
  {
    id: "demo-evening", slug: "cafe-evening", status: "demo", isSponsored: false,
    title: "Cafe Evening Special", businessName: "Open House Cafe",
    description: "A sample evening pairing of a hot drink and a pastry.",
    coverImage: "/images/offers/cafe-evening.webp", imageAlt: "Latte and croissant beside a book",
    terms: "No drink or food item can be claimed.",
  },
  {
    id: "demo-rooftop", slug: "rooftop-dining", status: "demo", isSponsored: false,
    title: "Rooftop Dining Special", businessName: "Skkky Club",
    description: "A sample sunset dining package for two on a rooftop.",
    coverImage: "/images/offers/rooftop-dining.webp", imageAlt: "Sunset skyline from a rooftop",
    terms: "No table, seating preference or package is available through this example.",
  },
  {
    id: "demo-biryani", slug: "biryani-combo", status: "demo", isSponsored: false,
    title: "Biryani Combo", businessName: "Zaika Biryani House",
    description: "A sample combo featuring biryani with a side of raita.",
    coverImage: "/images/offers/biryani-combo.webp", imageAlt: "Chicken biryani being served",
    terms: "Not a menu listing. No dine-in or takeaway entitlement.",
  },
  {
    id: "demo-weekend", slug: "weekend-dining", status: "demo", isSponsored: false,
    title: "Weekend Dining Special", businessName: "Foxtrot Siliguri",
    description: "A sample weekend dinner with a selection of shared starters.",
    coverImage: "/images/offers/weekend-dining.webp", imageAlt: "Long table set for dinner",
    terms: "No weekend booking or complimentary starters are included.",
  },
  {
    id: "demo-asian", slug: "asian-dining", status: "demo", isSponsored: false,
    title: "Asian Dining Example", businessName: "Mamagoto Siliguri",
    description: "An imagined shared-dish dining promotion.",
    coverImage: "/images/business/dumplings.webp", imageAlt: "Dumplings cooking in a pan",
    terms: "No dishes, booking or benefit can be claimed.",
  },
  {
    id: "demo-vegetarian", slug: "vegetarian-lunch", status: "demo", isSponsored: false,
    title: "Vegetarian Lunch Example", businessName: "Sagar Family Restaurant",
    description: "An imagined vegetarian lunch pairing.",
    coverImage: "/images/businesses/restaurants/sagar-family-restaurant.webp", imageAlt: "Dosa with chutney and sambar",
    terms: "No meal or menu item can be claimed.",
  },
  {
    id: "demo-nightlife", slug: "nightlife-evening", status: "demo", isSponsored: false,
    title: "Nightlife Evening Example", businessName: "Hashtag",
    description: "An imagined evening promotion for a group.",
    coverImage: "/images/business/cocktail.webp", imageAlt: "A garnished cocktail",
    terms: "No entry, drinks or group benefit are included.",
  },
];
