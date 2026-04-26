import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { fetchRecentCves } from "@/lib/cve/nvd";
import { fetchKevCatalog } from "@/lib/cve/kev";
import { isAuthorizedCron } from "@/lib/auth";

export const maxDuration = 300;

export async function GET(request: NextRequest) {
  if (!isAuthorizedCron(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createAdminClient();

  // Fetch CVEs and KEV catalog in parallel
  const [cves, kev] = await Promise.all([
    fetchRecentCves(7).catch((e) => {
      console.error("[CVE] NVD fetch failed:", e);
      return [];
    }),
    fetchKevCatalog().catch((e) => {
      console.error("[CVE] KEV fetch failed:", e);
      return [];
    }),
  ]);

  if (cves.length === 0 && kev.length === 0) {
    return NextResponse.json(
      { error: "Failed to fetch from both NVD and CISA KEV" },
      { status: 500 }
    );
  }

  // Build a KEV lookup map
  const kevMap = new Map(kev.map((k) => [k.cveID, k]));

  // Enrich CVEs with KEV data
  const enrichedCves = cves.map((cve) => {
    const kevEntry = kevMap.get(cve.cve_id);
    return {
      ...cve,
      is_kev: !!kevEntry,
      kev_due_date: kevEntry?.dueDate || null,
      kev_action: kevEntry?.requiredAction || null,
    };
  });

  // Also include KEV entries that aren't in the recent NVD pull (older but still actively exploited)
  const recentCveIds = new Set(cves.map((c) => c.cve_id));
  const kevOnlyEntries = kev
    .filter((k) => !recentCveIds.has(k.cveID))
    .map((k) => ({
      cve_id: k.cveID,
      description: k.shortDescription,
      cvss_score: null,
      cvss_vector: null,
      severity: null,
      published_date: k.dateAdded,
      last_modified: k.dateAdded,
      vendor: k.vendorProject,
      product: k.product,
      refs: [],
      is_kev: true,
      kev_due_date: k.dueDate,
      kev_action: k.requiredAction,
    }));

  const allCves = [...enrichedCves, ...kevOnlyEntries];

  if (allCves.length === 0) {
    return NextResponse.json({ inserted: 0, message: "No CVEs to insert" });
  }

  const { data, error } = await supabase
    .from("cves")
    .upsert(allCves, { onConflict: "cve_id", ignoreDuplicates: false })
    .select("id");

  if (error) {
    console.error("[CVE] Supabase upsert failed:", error);
    return NextResponse.json(
      { error: "Database upsert failed", details: error.message },
      { status: 500 }
    );
  }

  console.log(
    `[CVE] Upserted ${data?.length || 0} CVEs (NVD: ${cves.length}, KEV: ${kev.length})`
  );

  return NextResponse.json({
    upserted: data?.length || 0,
    nvd_count: cves.length,
    kev_count: kev.length,
    kev_actively_exploited: enrichedCves.filter((c) => c.is_kev).length,
  });
}
