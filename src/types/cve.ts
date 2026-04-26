export interface Cve {
  id: string;
  cve_id: string;
  description: string | null;
  cvss_score: number | null;
  cvss_vector: string | null;
  severity: CveSeverity | null;
  published_date: string | null;
  last_modified: string | null;
  is_kev: boolean;
  kev_due_date: string | null;
  kev_action: string | null;
  vendor: string | null;
  product: string | null;
  refs: string[];
  fetched_at: string;
}

export type CveSeverity = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";

export function getSeverityFromScore(score: number | null): CveSeverity | null {
  if (score === null || score === undefined) return null;
  if (score >= 9.0) return "CRITICAL";
  if (score >= 7.0) return "HIGH";
  if (score >= 4.0) return "MEDIUM";
  return "LOW";
}

export interface RawCve {
  cve_id: string;
  description: string | null;
  cvss_score: number | null;
  cvss_vector: string | null;
  severity: CveSeverity | null;
  published_date: string | null;
  last_modified: string | null;
  vendor: string | null;
  product: string | null;
  refs: string[];
}
