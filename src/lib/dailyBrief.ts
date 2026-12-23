import type { FeedItem } from "./newsFeed";

export type BriefItem = FeedItem & { happeningToday: boolean };

const dayMs = 86_400_000;
const months = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const monthPattern = months.join("|");
const datePattern = new RegExp(
  `\\b(\\d{1,2})(?:st|nd|rd|th)?(?:\\s*(?:and|to|&|–|-)\\s*(\\d{1,2})(?:st|nd|rd|th)?)?\\s+(${monthPattern})\\b|\\b(${monthPattern})\\s+(\\d{1,2})\\b`,
  "gi",
);
const incidentPattern = /\b(arrest\w*|murder\w*|seiz\w*|theft|stolen|stealing|assault\w*|rape\w*|drugs?|racket|accused|injur\w*|collision|collid\w*|killed|dies?|died|deaths?|dead|illegal\w*|smuggl\w*|clash\w*|firing)\b/i;
const announcementPattern = /\b(scheduled|upcoming|ahead of|will be held|to be held)\b/i;

function mentionedDays(text: string, today: number): number[] {
  const year = new Date(today).getUTCFullYear();
  return [...text.matchAll(datePattern)].flatMap(match => {
    const month = months.indexOf((match[3] ?? match[4]).toLowerCase());
    return [match[1] ?? match[5], match[2]].filter(Boolean).map(day => {
      const date = Date.UTC(year, month, Number(day));
      // Stories in late December can mention January, and the reverse.
      if (date - today > 180 * dayMs) return Date.UTC(year - 1, month, Number(day));
      if (today - date > 180 * dayMs) return Date.UTC(year + 1, month, Number(day));
      return date;
    });
  });
}

/** Picks recent stories that help someone plan their day, leaving incidents to the full news feed. */
export function makeDailyBrief(feed: readonly FeedItem[], now: Date, timeZone: string, limit = 5): BriefItem[] {
  const localDay = new Intl.DateTimeFormat("sv-SE", { timeZone });
  const today = Date.parse(localDay.format(now));

  return feed.flatMap(item => {
    const published = Date.parse(localDay.format(new Date(item.publishedAt)));
    const age = (today - published) / dayMs;
    if (age < 0 || age > 7 || item.sponsored || incidentPattern.test(item.title)) return [];

    const text = `${item.title} ${item.summary}`;
    const days = mentionedDays(text, today);
    if (days.length && days.every(day => day < today) && announcementPattern.test(text)) return [];

    const happeningToday = published < today && days.includes(today);
    const soon = days.some(day => day > today && day <= today + 7 * dayMs);
    return [{ item: { ...item, happeningToday }, score: (happeningToday ? 20 : 0) + (soon ? 3 : 0) - age }];
  }).sort((a, b) => b.score - a.score).slice(0, limit).map(entry => entry.item);
}
