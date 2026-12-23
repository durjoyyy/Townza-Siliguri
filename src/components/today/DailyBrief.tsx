import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { BriefItem } from "@/lib/dailyBrief";

function Headline({ item }: { item: BriefItem }) {
  return <h3>{item.detailUrl
    ? <Link href={item.detailUrl}>{item.title}</Link>
    : <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">{item.title}</a>}</h3>;
}

function Meta({ item, date }: { item: BriefItem; date: Intl.DateTimeFormat }) {
  return <p className="brief-meta">
    <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">{item.sourceName} ↗</a>
    <time dateTime={item.publishedAt}>{date.format(new Date(item.publishedAt))}</time>
    {item.aiGenerated && <span>AI summary</span>}
  </p>;
}

export function DailyBrief({ items, timeZone }: { items: BriefItem[]; timeZone: string }) {
  const date = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone });
  const [lead, ...rest] = items;

  return (
    <section className="container today-section" aria-labelledby="brief-heading">
      <div className="today-heading">
        <h2 id="brief-heading">Know before you go out</h2>
        <Link className="today-more" href="/news">All news <ArrowRight size={18} aria-hidden="true" /></Link>
      </div>
      {lead ? <div className="brief">
        <article className="brief-lead">
          <span className="brief-tag">{lead.happeningToday ? "Happening today" : lead.category}</span>
          <Headline item={lead} />
          <p>{lead.summary}</p>
          <Meta item={lead} date={date} />
        </article>
        {rest.length > 0 && <ul className="brief-list">{rest.map(item => (
          <li key={item.id}>
            <article>
              <span className="brief-tag">{item.happeningToday ? "Happening today" : item.category}</span>
              <Headline item={item} />
              <Meta item={item} date={date} />
            </article>
          </li>
        ))}</ul>}
      </div> : <p className="empty-state">Nothing useful to report yet today. The full news feed has earlier stories.</p>}
      {items.some(item => item.aiGenerated) && <p className="today-note">AI summaries can get things wrong. Check the original story.</p>}
    </section>
  );
}
