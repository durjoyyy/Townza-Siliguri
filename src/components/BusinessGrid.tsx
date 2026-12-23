import Image from "next/image";
import Link from "next/link";
import type { Business } from "@/types/content";
import { SaveButton } from "./personal/SaveButton";

export function BusinessGrid({ places, eager = false }: { places: Business[]; eager?: boolean }) {
  return (
    <ul className="shops">
      {places.map((place, index) => (
        <li key={place.id} className="shop" data-kind={place.category}>
          <span className="awning" aria-hidden="true" />
          <div className="shop-window">
            <Image src={place.coverImage} width={640} height={400} alt={place.imageAlt} loading={eager && index < 4 ? "eager" : "lazy"}
              sizes="(max-width: 620px) 100vw, (max-width: 1000px) 50vw, 25vw" />
            <span className="photo-disclosure">Illustrative photo</span>
          </div>
          <SaveButton item={{ type: "place", id: place.id, slug: place.slug }} title={place.name} />
          <div className="shop-body">
            <h3><Link href={`/places/${place.slug}`}>{place.name}</Link></h3>
            <p>{place.area}</p>
            <p className="ticket-facts">{place.categories.slice(0, 3).map(category => <span key={category}>{category}</span>)}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
