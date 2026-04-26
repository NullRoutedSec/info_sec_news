export interface Article {
  id: string;
  title: string;
  url: string;
  source: string;
  author: string | null;
  published_at: string | null;
  ingested_at: string;
  content_snippet: string | null;
  image_url: string | null;
  category: string | null;
  ai_summary: string | null;
  threat_score: number | null;
  relevance_score: number | null;
  is_enriched: boolean;
  country_code: string | null;
  country_name: string | null;
  metadata: Record<string, unknown>;
}

export type ArticleCategory =
  | "malware"
  | "vulnerability"
  | "apt"
  | "data-breach"
  | "policy"
  | "tools"
  | "other";

export type SeverityLevel = "critical" | "high" | "medium" | "low";

export function getSeverity(score: number | null): SeverityLevel {
  if (!score) return "low";
  if (score >= 80) return "critical";
  if (score >= 50) return "high";
  if (score >= 20) return "medium";
  return "low";
}

export function getSeverityColor(severity: SeverityLevel): string {
  switch (severity) {
    case "critical":
      return "text-severity-critical";
    case "high":
      return "text-severity-high";
    case "medium":
      return "text-severity-medium";
    case "low":
      return "text-severity-low";
  }
}
