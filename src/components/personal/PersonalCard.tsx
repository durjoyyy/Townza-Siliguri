import Image from "next/image";
import Link from "next/link";
import type { DiscoveryItem } from "@/lib/discovery";
import { SaveButton } from "./SaveButton";

export function PersonalCard({ item, reason }: { item: DiscoveryItem; reason?: string }) {
  return (
    <article className="news-card personal-card">
      {item.type === "place" && <span className="awning" data-kind={item.label} aria-hidden="true" />}
      <Link href={item.href} className="card-image" aria-label={item.title}>
        <Image src={item.image} alt={item.imageAlt} width={640} height={360} sizes="(max-width: 650px) 100vw, 33vw" />
        <span className="photo-disclosure">Illustrative photo</span>
      </Link>
      <SaveButton item={item} title={item.title} />
      <div className="card-body">
        <span className="eyebrow">{item.label}</span>
        <h3><Link href={item.href}>{item.title}</Link></h3>
        <p>{item.description}</p>
        {reason && <p>{reason}</p>}
      </div>
    </article>
  );
}
