import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { FEED_SOURCES } from "@/lib/feeds/sources";
import { fetchRssFeed } from "@/lib/feeds/rss";
import { fetchRedditFeed } from "@/lib/feeds/reddit";
import { isAuthorizedCron } from "@/lib/auth";
import type { RawArticle } from "@/types/feed";

export async function GET(request: NextRequest) {
  if (!isAuthorizedCron(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createAdminClient();
  const results: RawArticle[] = [];
  const errors: string[] = [];

  // Fetch all feeds in parallel
  const fetchPromises = FEED_SOURCES.map(async (source) => {
    try {
      const articles =
        source.type === "rss"
          ? await fetchRssFeed(source)
          : await fetchRedditFeed(source);
      return { source: source.id, articles };
    } catch (error) {
      const msg = `Failed to fetch ${source.name}: ${error}`;
      console.error(msg);
      errors.push(msg);
      return { source: source.id, articles: [] };
    }
  });

  const feedResults = await Promise.all(fetchPromises);

  for (const result of feedResults) {
    results.push(...result.articles);
  }

  if (results.length === 0) {
    return NextResponse.json({
      inserted: 0,
      skipped: 0,
      errors,
      message: "No articles fetched from any source",
    });
  }

  // Upsert articles — skip duplicates by URL
  const { data, error } = await supabase
    .from("articles")
    .upsert(
      results.map((article) => ({
        title: article.title,
        url: article.url,
        source: article.source,
        author: article.author,
        published_at: article.published_at,
        content_snippet: article.content_snippet,
        image_url: article.image_url,
      })),
      { onConflict: "url", ignoreDuplicates: true }
    )
    .select("id");

  if (error) {
    console.error("[Ingest] Supabase error:", error);
    return NextResponse.json(
      { error: "Database insert failed", details: error.message },
      { status: 500 }
    );
  }

  const inserted = data?.length || 0;
  const skipped = results.length - inserted;

  console.log(`[Ingest] Inserted: ${inserted}, Skipped: ${skipped}`);

  return NextResponse.json({
    inserted,
    skipped,
    total_fetched: results.length,
    errors: errors.length > 0 ? errors : undefined,
  });
}
