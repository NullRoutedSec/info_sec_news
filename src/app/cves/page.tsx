import { CvePage } from "@/components/cve/CvePage";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Cve } from "@/types/cve";

export const revalidate = 600; // 10 min ISR

export default async function CvesPage() {
  let cves: Cve[] = [];

  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("cves")
      .select("*")
      .order("is_kev", { ascending: false })
      .order("cvss_score", { ascending: false, nullsFirst: false })
      .order("published_date", { ascending: false })
      .limit(500);

    if (!error && data) {
      cves = data as Cve[];
    }
  } catch (e) {
    console.error("[CVEs] Failed to load:", e);
  }

  return <CvePage cves={cves} />;
}
