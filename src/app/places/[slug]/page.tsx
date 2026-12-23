import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Martini, Utensils } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { OptimizedImage } from "@/components/media/OptimizedImage";
import { businesses } from "@/data/businesses";
import { TrackView } from "@/components/personal/TrackView";
import { SaveButton } from "@/components/personal/SaveButton";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return businesses.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const place = businesses.find(item => item.slug === slug);
  if (!place) notFound();
  return { title: place.name, description: place.description, alternates: { canonical: `/places/${slug}` } };
}

export default async function PlacePage({ params }: Props) {
  const { slug } = await params;
  const place = businesses.find(item => item.slug === slug);
  if (!place) notFound();
  return (
    <>
      <TrackView type="place" id={place.id} slug={place.slug} />
      <PageHeader title={place.name} icon={place.category === "Pubs" ? Martini : Utensils}
        tag={<Link className="page-tag" href={`/explore/${place.category.toLowerCase()}`}>{place.category}</Link>}>
        <p>{place.description}</p>
      </PageHeader>
      <div className="section container prose-layout">
        <div>
          <figure>
            <div className="article-cover-wrap"><span className="awning" data-kind={place.category} aria-hidden="true" />
              <OptimizedImage src={place.coverImage} alt={place.imageAlt} width={760} height={428} priority className="article-cover" /></div>
            <figcaption className="image-note">Illustrative photography, not the venue or its menu. <a href={place.imageSourceUrl}>{place.imageCredit}</a></figcaption>
          </figure>
          {place.gallery.length > 0 && (
            <div className="gallery">
              {place.gallery.map(photo => (
                <figure key={photo.src}>
                  <OptimizedImage src={photo.src} alt={photo.alt} width={550} height={340} />
                  <figcaption className="image-note">Illustrative · <a href={photo.sourceUrl}>{photo.credit}</a></figcaption>
                </figure>
              ))}
            </div>
          )}
        </div>
        <aside className="detail-sidebar">
          <a className="source-link" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${place.name}, ${place.address}`)}`} target="_blank" rel="noopener noreferrer">Open map ↗</a>
          <div className="detail-actions">
            <SaveButton item={{ type: "place", id: place.id, slug: place.slug }} title={place.name} />
            {place.phone && <a className="text-link" href={`tel:${place.phone.replace(/[^+\d]/g, "")}`}>Call</a>}
            {place.menuUrl && <a className="text-link" href={place.menuUrl} target="_blank" rel="noopener noreferrer">Menu ↗</a>}
            {place.instagram && <a className="text-link" href={place.instagram} target="_blank" rel="noopener noreferrer">Instagram ↗</a>}
            {place.website && place.website !== place.sourceUrl && <a className="text-link" href={place.website} target="_blank" rel="noopener noreferrer">Website ↗</a>}
          </div>
          <dl>
            <div><dt>Where</dt><dd>{place.address}</dd></div>
            {place.openingHours && <div><dt>Open</dt><dd>{place.openingHours}</dd></div>}
            {place.phone && <div><dt>Phone</dt><dd>{place.phone}</dd></div>}
            {place.priceRange && <div><dt>Price</dt><dd>{place.priceRange}</dd></div>}
            <div><dt>Good for</dt><dd>{place.categories.join(", ")}</dd></div>
          </dl>
          <p className="today-note">Details come from <a href={place.sourceUrl} target="_blank" rel="noopener noreferrer">this listing ↗</a>. Call ahead, as timings can change.</p>
        </aside>
      </div>
    </>
  );
}
