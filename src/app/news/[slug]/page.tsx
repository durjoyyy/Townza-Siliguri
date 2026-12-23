import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Newspaper } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { getNewsBySlug, getLatestNews } from "@/data/repositories";
import { OptimizedImage } from "@/components/media/OptimizedImage";
import { TrackView } from "@/components/personal/TrackView";
import { SaveButton } from "@/components/personal/SaveButton";

export function generateStaticParams() {
  return getLatestNews().map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = getNewsBySlug(slug);
  if (!article) return { title: "Story not found" };
  return { title: article.title, description: article.excerpt, alternates: { canonical: `/news/${article.slug}` } };
}

export default async function NewsArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = getNewsBySlug(slug);
  if (!article) notFound();
  const published = new Intl.DateTimeFormat("en-IN", { dateStyle: "long", timeZone: "Asia/Kolkata" }).format(new Date(article.publishedAt));

  return (
    <>
      <TrackView type="news" id={article.id} slug={article.slug} />
      <PageHeader title={article.title} icon={Newspaper} tag={<p className="page-tag">{article.category}</p>}><p>{article.excerpt}</p></PageHeader>
      <section className="section container prose-layout">
        <article>
          <OptimizedImage src={article.coverImage} alt={article.imageAlt} width={760} height={428} priority className="article-cover" />
          <p className="image-note">Illustrative photo, not a photograph of the reported story. <a href={article.imageSourceUrl}>{article.imageCredit}</a></p>
          <div className="article-body"><p>{article.content}</p></div>
          <a className="source-link" href={article.sourceUrl} target="_blank" rel="noopener noreferrer">Read original at {article.sourceName}</a>
        </article>
        <aside className="detail-sidebar">
          <SaveButton item={{ type: "news", id: article.id, slug: article.slug }} title={article.title} />
          <div><strong>Published</strong>{published}</div>
          <div><strong>Location</strong>{article.location}</div>
          <div><strong>Source</strong>{article.sourceName}</div>
          {article.isSponsored && <div><strong>Disclosure</strong>Sponsored content</div>}
        </aside>
      </section>
    </>
  );
}
