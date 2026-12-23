import type { DemoOffer } from "@/types/content";
import { OptimizedImage } from "../media/OptimizedImage";
import { SaveButton } from "../personal/SaveButton";

export function OfferCard({ offer }: { offer: DemoOffer }) {
  return (
    <article className="news-card offer-card personal-card" id={offer.slug}>
      <div className="card-image">
        <OptimizedImage src={offer.coverImage} alt={offer.imageAlt} width={640} height={360} />
        <span className="photo-disclosure">Illustrative photo</span>
      </div>
      <SaveButton item={{ type: "offer", id: offer.id, slug: offer.slug }} title={offer.title} />
      <div className="card-body">
        <span className="eyebrow">DEMO OFFER</span>
        <h3>{offer.title}</h3>
        <strong>{offer.businessName}</strong>
        <p>{offer.description}</p>
        <p><strong>Demonstration offer. Not redeemable.</strong></p>
        <details>
          <summary>Sample promotion terms</summary>
          <p>No validity period or business approval. {offer.terms}</p>
        </details>
      </div>
    </article>
  );
}
