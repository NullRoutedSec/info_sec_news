import type { Article } from "@/types/article";

export type TimeBucket = "today" | "yesterday" | "this-week" | "earlier";

export const BUCKET_LABELS: Record<TimeBucket, string> = {
  today: "Today",
  yesterday: "Yesterday",
  "this-week": "Earlier this week",
  earlier: "Older",
};

export function getTimeBucket(date: string | null): TimeBucket {
  if (!date) return "earlier";

  const articleDate = new Date(date);
  const now = new Date();

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfYesterday = new Date(startOfToday);
  startOfYesterday.setDate(startOfYesterday.getDate() - 1);
  const startOfWeek = new Date(startOfToday);
  startOfWeek.setDate(startOfWeek.getDate() - 7);

  if (articleDate >= startOfToday) return "today";
  if (articleDate >= startOfYesterday) return "yesterday";
  if (articleDate >= startOfWeek) return "this-week";
  return "earlier";
}

export function groupArticlesByTime(
  articles: Article[]
): Array<{ bucket: TimeBucket; articles: Article[] }> {
  const groups = new Map<TimeBucket, Article[]>();

  for (const article of articles) {
    const bucket = getTimeBucket(article.published_at);
    if (!groups.has(bucket)) groups.set(bucket, []);
    groups.get(bucket)!.push(article);
  }

  const order: TimeBucket[] = ["today", "yesterday", "this-week", "earlier"];
  return order
    .filter((b) => groups.has(b))
    .map((bucket) => ({ bucket, articles: groups.get(bucket)! }));
}
