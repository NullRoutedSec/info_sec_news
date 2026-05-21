import Parser from "rss-parser";
import type { RawArticle } from "@/types/feed";
import type { FeedSource } from "@/types/feed";
import { sanitizeHttpUrl } from "@/lib/safe-url";

const parser = new Parser({
  timeout: 10000,
  headers: {
    "User-Agent": "InfoSecNews/1.0 (Cybersecurity News Aggregator)",
  },
});

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trimEnd() + "...";
}

export async function fetchRssFeed(source: FeedSource): Promise<RawArticle[]> {
  try {
    const feed = await parser.parseURL(source.url);

    return (feed.items || []).map((item) => {
      const snippet = item.contentSnippet || item.content || item.summary || "";
      const cleanSnippet = stripHtml(snippet);

      return {
        title: item.title?.trim() || "Untitled",
        url: sanitizeHttpUrl(item.link) || "",
        source: source.id,
        author: item.creator || item.author || null,
        published_at: item.isoDate || item.pubDate || null,
        content_snippet: truncate(cleanSnippet, 500),
        image_url: sanitizeHttpUrl(item.enclosure?.url),
      };
    }).filter((article) => article.url);
  } catch (error) {
    console.error(`[RSS] Failed to fetch ${source.name}:`, error);
    return [];
  }
}
