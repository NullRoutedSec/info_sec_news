import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { enrichArticle } from "@/lib/ai/enrich";
import { isAuthorizedCron } from "@/lib/auth";

const BATCH_SIZE = 30;
// gemini-2.5-flash free tier: 10 RPM. 6.5s spacing = ~9.2 RPM, fits under limit.
// 30 calls × 6.5s ≈ 195s, well under Vercel's 300s maxDuration.
const REQUEST_DELAY_MS = 6500;

export const maxDuration = 300; // Allow up to 5 minutes for AI calls

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function GET(request: NextRequest) {
  if (!isAuthorizedCron(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createAdminClient();

  // Fetch unenriched articles
  const { data: articles, error: fetchError } = await supabase
    .from("articles")
    .select("id, title, content_snippet, source")
    .eq("is_enriched", false)
    .order("published_at", { ascending: false })
    .limit(BATCH_SIZE);

  if (fetchError) {
    console.error("[Enrich] Failed to fetch articles:", fetchError);
    return NextResponse.json(
      { error: "Failed to fetch articles" },
      { status: 500 }
    );
  }

  if (!articles || articles.length === 0) {
    return NextResponse.json({ enriched: 0, message: "No articles to enrich" });
  }

  let succeeded = 0;
  let failed = 0;
  const errors: Array<{ id: string; error: string }> = [];

  for (let i = 0; i < articles.length; i++) {
    const article = articles[i];
    if (i > 0) await sleep(REQUEST_DELAY_MS);

    try {
      const enrichment = await enrichArticle({
        title: article.title,
        content_snippet: article.content_snippet,
        source: article.source,
      });

      const { error: updateError } = await supabase
        .from("articles")
        .update({
          ai_summary: enrichment.summary,
          threat_score: enrichment.threat_score,
          relevance_score: enrichment.relevance_score,
          category: enrichment.category,
          country_code: enrichment.country_code,
          country_name: enrichment.country_name,
          is_enriched: true,
        })
        .eq("id", article.id);

      if (updateError) {
        throw new Error(updateError.message);
      }

      succeeded++;
    } catch (error) {
      failed++;
      const message = error instanceof Error ? error.message : String(error);
      // Log full detail server-side, but don't echo provider/db internals in the response
      console.error(`[Enrich] Failed for ${article.id}:`, message);
      errors.push({ id: article.id, error: "enrichment failed" });
    }
  }

  console.log(`[Enrich] Done: ${succeeded} succeeded, ${failed} failed`);

  return NextResponse.json({
    enriched: succeeded,
    failed,
    total: articles.length,
    errors: errors.length > 0 ? errors : undefined,
  });
}
