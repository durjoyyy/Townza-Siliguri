import Link from "next/link";
import { NewsPhoto } from "./NewsPhoto";
import type { FeedItem } from "@/lib/newsFeed";

export function NewsFeed({ items, timeZone }: { items: FeedItem[]; timeZone: string }) {
  const date = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone });
  return (
    <div className="news-feed">
      {items.map(item => (
        <article className="news-feed-item" key={item.id}>
          <div className="news-feed-copy">
            <div className="news-feed-meta">
              <span>{item.category}</span>
              <time dateTime={item.publishedAt}>{date.format(new Date(item.publishedAt))}</time>
              {item.aiGenerated && <span>AI summary</span>}
              {item.sponsored && <span>Sponsored</span>}
            </div>
            <h2>{item.detailUrl
              ? <Link href={item.detailUrl}>{item.title}</Link>
              : <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">{item.title}</a>}</h2>
            <p>{item.summary}</p>
            <a className="news-feed-source" href={item.sourceUrl} target="_blank" rel="noopener noreferrer">
              Read original at {item.sourceName} ↗
            </a>
          </div>
          <NewsPhoto image={item.image} />
        </article>
      ))}
    </div>
  );
}
