import Link from "next/link";
import type { NewsArticle } from "@/types/content";
import { OptimizedImage } from "../media/OptimizedImage";
import { SaveButton } from "../personal/SaveButton";

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date(date));
}

export function NewsCard({ article }: { article: NewsArticle }) {
  return (
    <article className="news-card personal-card">
      <Link href={`/news/${article.slug}`} className="card-image" aria-label={article.title}>
        <OptimizedImage src={article.coverImage} alt={article.imageAlt} width={640} height={360} />
        <span className="photo-disclosure">Illustrative photo</span>
      </Link>
      <SaveButton item={{ type: "news", id: article.id, slug: article.slug }} title={article.title} />
      <div className="card-body">
        {article.isSponsored && <span className="eyebrow">Sponsored content</span>}
        <div className="card-meta"><span>{article.category}</span><time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time></div>
        <h3><Link href={`/news/${article.slug}`}>{article.title}</Link></h3>
        <p>{article.excerpt}</p>
        <span className="source-name">Via {article.sourceName}</span>
      </div>
    </article>
  );
}
