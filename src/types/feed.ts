export interface FeedSource {
  id: string;
  name: string;
  url: string;
  type: "rss" | "reddit";
}

export interface RawArticle {
  title: string;
  url: string;
  source: string;
  author: string | null;
  published_at: string | null;
  content_snippet: string | null;
  image_url: string | null;
}
