import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { generateBriefing } from "@/lib/ai/briefing";
import { isAuthorizedCron } from "@/lib/auth";
import type { Article } from "@/types/article";
import type { Cve } from "@/types/cve";

export const maxDuration = 300;

export async function GET(request: NextRequest) {
  if (!isAuthorizedCron(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createAdminClient();
  const today = new Date().toISOString().slice(0, 10);

  // Check if today's briefing already exists
  const { data: existing } = await supabase
    .from("briefings")
    .select("id")
    .eq("date", today)
    .maybeSingle();

  if (existing) {
    return NextResponse.json({
      message: "Briefing for today already exists",
      date: today,
    });
  }

  // Fetch top articles from last 24h
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { data: articles } = await supabase
    .from("articles")
    .select("*")
    .eq("is_enriched", true)
    .gte("published_at", oneDayAgo)
    .order("threat_score", { ascending: false, nullsFirst: false })
    .limit(15);

  // Fetch new critical CVEs from last 7 days, prioritizing KEV entries
  const sevenDaysAgo = new Date(
    Date.now() - 7 * 24 * 60 * 60 * 1000
  ).toISOString();
  const { data: cves } = await supabase
    .from("cves")
    .select("*")
    .or(`is_kev.eq.true,severity.eq.CRITICAL`)
    .gte("published_date", sevenDaysAgo)
    .order("is_kev", { ascending: false })
    .order("cvss_score", { ascending: false, nullsFirst: false })
    .limit(20);

  if ((articles?.length || 0) === 0 && (cves?.length || 0) === 0) {
    return NextResponse.json(
      { error: "No articles or CVEs available to generate briefing" },
      { status: 400 }
    );
  }

  try {
    const content = await generateBriefing(
      (articles || []) as Article[],
      (cves || []) as Cve[]
    );

    const articleIds = (articles || []).map((a) => a.id);
    const cveIds = (cves || []).map((c) => c.id);

    const { error: insertError } = await supabase.from("briefings").insert({
      date: today,
      content,
      article_ids: articleIds,
      cve_ids: cveIds,
    });

    if (insertError) {
      throw new Error(insertError.message);
    }

    console.log(`[Briefing] Generated for ${today} (${content.length} chars)`);

    return NextResponse.json({
      date: today,
      content_length: content.length,
      articles_used: articleIds.length,
      cves_used: cveIds.length,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("[Briefing] Generation failed:", message);
    return NextResponse.json(
      { error: "Briefing generation failed", details: message },
      { status: 500 }
    );
  }
}
