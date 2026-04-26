import type { RawCve, CveSeverity } from "@/types/cve";
import { getSeverityFromScore } from "@/types/cve";

const NVD_API_BASE = "https://services.nvd.nist.gov/rest/json/cves/2.0";

interface NvdCvssData {
  baseScore: number;
  vectorString?: string;
  baseSeverity?: string;
}

interface NvdCvssMetric {
  cvssData?: NvdCvssData;
}

interface NvdCpeMatch {
  criteria?: string;
}

interface NvdNode {
  cpeMatch?: NvdCpeMatch[];
}

interface NvdConfiguration {
  nodes?: NvdNode[];
}

interface NvdCveItem {
  cve: {
    id: string;
    published?: string;
    lastModified?: string;
    descriptions?: Array<{ lang: string; value: string }>;
    metrics?: {
      cvssMetricV31?: NvdCvssMetric[];
      cvssMetricV30?: NvdCvssMetric[];
      cvssMetricV2?: NvdCvssMetric[];
    };
    references?: Array<{ url: string }>;
    configurations?: NvdConfiguration[];
  };
}

interface NvdResponse {
  vulnerabilities?: NvdCveItem[];
  totalResults?: number;
  resultsPerPage?: number;
  startIndex?: number;
}

function extractVendorProduct(item: NvdCveItem): {
  vendor: string | null;
  product: string | null;
} {
  const cpeMatches = item.cve.configurations?.flatMap(
    (c) => c.nodes?.flatMap((n) => n.cpeMatch || []) || []
  );

  for (const match of cpeMatches || []) {
    if (!match.criteria) continue;
    // CPE 2.3 format: cpe:2.3:part:vendor:product:version:...
    const parts = match.criteria.split(":");
    if (parts.length >= 5) {
      return { vendor: parts[3] || null, product: parts[4] || null };
    }
  }
  return { vendor: null, product: null };
}

function extractCvss(item: NvdCveItem): {
  score: number | null;
  vector: string | null;
  severity: CveSeverity | null;
} {
  const metrics = item.cve.metrics;
  const cvss31 = metrics?.cvssMetricV31?.[0]?.cvssData;
  const cvss30 = metrics?.cvssMetricV30?.[0]?.cvssData;
  const cvss2 = metrics?.cvssMetricV2?.[0]?.cvssData;

  const cvss = cvss31 || cvss30 || cvss2;
  if (!cvss) return { score: null, vector: null, severity: null };

  const severity = (cvss.baseSeverity?.toUpperCase() as CveSeverity) ||
    getSeverityFromScore(cvss.baseScore);

  return {
    score: cvss.baseScore,
    vector: cvss.vectorString || null,
    severity,
  };
}

function normalizeCve(item: NvdCveItem): RawCve {
  const description =
    item.cve.descriptions?.find((d) => d.lang === "en")?.value || null;
  const { score, vector, severity } = extractCvss(item);
  const { vendor, product } = extractVendorProduct(item);
  const refs = (item.cve.references || []).map((r) => r.url).slice(0, 10);

  return {
    cve_id: item.cve.id,
    description,
    cvss_score: score,
    cvss_vector: vector,
    severity,
    published_date: item.cve.published || null,
    last_modified: item.cve.lastModified || null,
    vendor,
    product,
    refs,
  };
}

/**
 * Fetch CVEs published in the last N days from NIST NVD.
 * Free tier: 5 req/30s. We make a single paginated request per call.
 */
export async function fetchRecentCves(daysBack = 7): Promise<RawCve[]> {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - daysBack);

  // NVD requires ISO-8601 with milliseconds
  const fmt = (d: Date) => d.toISOString().replace(/\.\d{3}Z$/, ".000");

  const url = new URL(NVD_API_BASE);
  url.searchParams.set("pubStartDate", fmt(startDate));
  url.searchParams.set("pubEndDate", fmt(endDate));
  url.searchParams.set("resultsPerPage", "200");

  const response = await fetch(url.toString(), {
    headers: {
      "User-Agent": "InfoSecNews/1.0 (Cybersecurity Aggregator)",
    },
  });

  if (!response.ok) {
    throw new Error(`NVD API returned ${response.status}: ${response.statusText}`);
  }

  const data: NvdResponse = await response.json();
  return (data.vulnerabilities || []).map(normalizeCve);
}
