import { FeedPage } from "@/components/feed/FeedPage";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Article } from "@/types/article";
import type { ThreatBlip } from "@/components/viz/WorldThreatMap";

export const revalidate = 300;

export default async function Home() {
  let articles: Article[] = [];
  let blips: ThreatBlip[] = [];

  try {
    const supabase = await createServerSupabaseClient();
    const sevenDaysAgo = new Date(
      Date.now() - 7 * 24 * 60 * 60 * 1000
    ).toISOString();

    const [feedRes, blipsRes] = await Promise.all([
      supabase
        .from("articles")
        .select("*")
        .order("published_at", { ascending: false })
        .limit(200),
      supabase
        .from("articles")
        .select(
          "id,title,url,country_code,country_name,threat_score,category,published_at"
        )
        .eq("is_enriched", true)
        .not("country_code", "is", null)
        .gte("published_at", sevenDaysAgo)
        .order("threat_score", { ascending: false, nullsFirst: false })
        .limit(150),
    ]);

    if (feedRes.data) articles = feedRes.data;
    if (blipsRes.data) {
      blips = (blipsRes.data as Array<Partial<ThreatBlip>>)
        .filter(
          (a): a is ThreatBlip =>
            !!a.id && !!a.title && !!a.url && !!a.country_code &&
            typeof a.threat_score === "number"
        );
    }
  } catch (e) {
    console.error("[Home] Supabase load failed:", e);
  }

  return <FeedPage articles={articles} blips={blips} />;
}
