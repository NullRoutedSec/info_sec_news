import type { RawArticle } from "@/types/feed";
import type { FeedSource } from "@/types/feed";
import { sanitizeHttpUrl } from "@/lib/safe-url";

interface RedditPost {
  data: {
    title: string;
    url: string;
    permalink: string;
    author: string;
    created_utc: number;
    selftext: string;
    thumbnail: string;
    is_self: boolean;
    score: number;
  };
}

interface RedditResponse {
  data: {
    children: RedditPost[];
  };
}

export async function fetchRedditFeed(source: FeedSource): Promise<RawArticle[]> {
  try {
    const response = await fetch(source.url, {
      headers: {
        "User-Agent": "InfoSecNews/1.0 (Cybersecurity News Aggregator)",
      },
    });

    if (!response.ok) {
      throw new Error(`Reddit API returned ${response.status}`);
    }

    const data: RedditResponse = await response.json();

    return (data.data.children || [])
      .filter((post) => !post.data.is_self || post.data.selftext)
      .map<RawArticle | null>((post) => {
        const { data: p } = post;
        const candidateUrl = p.is_self
          ? `https://www.reddit.com${p.permalink}`
          : p.url;
        const articleUrl = sanitizeHttpUrl(candidateUrl);
        if (!articleUrl) return null;

        const snippet = p.selftext
          ? p.selftext.slice(0, 500)
          : `Shared on ${source.name} (score: ${p.score})`;

        return {
          title: p.title.trim(),
          url: articleUrl,
          source: source.id,
          author: p.author || null,
          published_at: new Date(p.created_utc * 1000).toISOString(),
          content_snippet: snippet,
          image_url: sanitizeHttpUrl(p.thumbnail),
        };
      })
      .filter((a): a is RawArticle => a !== null);
  } catch (error) {
    console.error(`[Reddit] Failed to fetch ${source.name}:`, error);
    return [];
  }
}
