import type { Metadata } from "next";
import { Tag } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { OfferCard } from "@/components/cards/OfferCard";
import { getDemoOffers } from "@/data/repositories";
import { getSelectedCity } from "@/lib/selectedCity";

export const metadata: Metadata = { title: "Demo offers", description: "Sample promotions for the Townza prototype. Not redeemable.", robots: { index: false } };

export default async function OffersPage() {
  const city = await getSelectedCity();
  if (city.slug !== "siliguri") return <>
    <PageHeader title="Offers" icon={Tag} />
    <section className="section container"><p className="empty-state">No offers are listed for {city.name} yet.</p></section>
  </>;
  return (
    <>
      <PageHeader title="Demo offers" icon={Tag}><p>These fictional examples are not approved by the named businesses. None can be redeemed.</p></PageHeader>
      <section className="section container news-grid">
        {getDemoOffers().map(offer => <OfferCard key={offer.id} offer={offer} />)}
      </section>
    </>
  );
}
