import { OptimizedImage } from "@/components/media/OptimizedImage";
import type { NewsIllustration } from "@/config/newsIllustrations";

export function NewsPhoto({ image }: { image: NewsIllustration }) {
  return <figure className="news-feed-figure">
    <OptimizedImage src={image.src} alt={image.alt} width={480} height={300} />
    <figcaption>Illustrative photo · <a href={image.sourceUrl} target="_blank" rel="noopener noreferrer">{image.credit}</a></figcaption>
  </figure>;
}
