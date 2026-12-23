export type ContentStatus = "draft" | "published" | "archived";
export type EventStatus = "upcoming" | "ongoing" | "past" | "cancelled";
export type EventVerificationStatus = "verified" | "needs-review" | "illustrative";
export type EventSubmissionStatus = "draft" | "pending" | "under-review" | "approved" | "rejected" | "published" | "cancelled";
export type VerificationStatus = "unverified" | "source-checked" | "claimed" | "verified";

export interface MediaAsset {
  id: string;
  path: string;
  alt: string;
  source: string;
  sourceUrl: string;
  license: string;
  attribution?: string;
  width: number;
  height: number;
  usageCategory: "hero" | "news" | "event" | "business" | "category" | "placeholder";
}

export interface NewsArticle {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  coverImage: string;
  imageAlt: string;
  imageSourceUrl: string;
  imageCredit: string;
  author: string;
  publishedAt: string;
  updatedAt: string;
  sourceName: string;
  sourceUrl: string;
  location: string;
  readingTime: number;
  tags: string[];
  status: ContentStatus;
  featured: boolean;
  isSponsored: boolean;
}

export interface CityEvent {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  coverImage: string;
  imageAlt: string;
  venue: string;
  address: string;
  city: string;
  startDate: string;
  endDate: string;
  organizer?: string;
  ticketUrl?: string;
  sourceUrl: string;
  priceLabel?: string;
  featured: boolean;
  isSponsored: boolean;
  imageDisclosure: string;
  imageCredit: string;
  imageSourceUrl: string;
  shortDescription?: string;
  subcategory?: string;
  locality?: string;
  sourceName?: string;
  verificationStatus?: EventVerificationStatus;
  cancelled?: boolean;
  organizerWebsite?: string;
  organizerSocialUrl?: string;
  organizerContact?: string;
  eventWebsite?: string;
  priceType?: "free" | "paid" | "unannounced";
  ageRestriction?: string;
  tags?: string[];
  timezone?: string;
}

export interface Business {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: "Restaurants" | "Pubs";
  categories: string[];
  area: string;
  sourceUrl: string;
  imageAlt: string;
  imageCredit: string;
  imageSourceUrl: string;
  coverImage: string;
  gallery: { src: string; alt: string; credit: string; sourceUrl: string }[];
  address: string;
  city: string;
  coordinates?: { latitude: number; longitude: number };
  openingHours?: string;
  phone?: string;
  website?: string;
  instagram?: string;
  priceRange?: "₹" | "₹₹" | "₹₹₹";
  menuUrl?: string;
  offers: string[];
  verificationStatus: VerificationStatus;
  isFeatured: boolean;
  isSponsored: boolean;
}

interface OfferBase {
  id: string;
  slug: string;
  title: string;
  description: string;
  coverImage: string;
  imageAlt: string;
  terms: string;
  isSponsored: boolean;
}

export interface DemoOffer extends OfferBase {
  status: "demo";
  businessName: string;
  isSponsored: false;
}

export interface BusinessOffer extends OfferBase {
  businessId: string;
  sourceUrl: string;
  validFrom: string;
  validUntil: string;
  redemptionInstructions: string;
  couponCode?: string;
  status: "draft" | "pending-partner-approval" | "verified-active" | "expired" | "archived";
}

export type Offer = DemoOffer | BusinessOffer;
