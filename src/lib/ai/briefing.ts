import { getGeminiClient, AI_MODEL } from "./client";
import type { Article } from "@/types/article";
import type { Cve } from "@/types/cve";

const BRIEFING_SYSTEM_PROMPT = `You are a senior cybersecurity intelligence analyst writing a daily threat briefing for a CISO and security leadership team. Produce a formal, structured intelligence report in Markdown format.

REQUIRED STRUCTURE — use these exact headers:

## EXECUTIVE SUMMARY
3-4 sentences capturing the day's most critical developments. Lead with the highest-severity item.

## TOP THREATS
Numbered list of the 3-5 most urgent items. Each entry: bold the threat title, then 1-2 sentences of context. Prefix with severity tag like [CRITICAL], [HIGH], [MEDIUM].

## VULNERABILITY WATCH
New critical CVEs and CISA KEV additions. Format each as: **CVE-ID** (vendor/product) — brief description and exploitation status.

## SECTOR IMPACT
Which industries are most affected (e.g., financial services, healthcare, government, critical infrastructure). 2-3 sentences.

## RECOMMENDED ACTIONS
Bullet list of 4-6 actionable defensive measures security teams should take in the next 24-48 hours.

STYLE RULES:
- Formal intelligence report tone — no "Hey there", no "Hope this helps"
- Use precise technical terminology
- Be concise and skimmable
- No preamble before the first header
- No closing pleasantries`;

export async function generateBriefing(
  articles: Article[],
  cves: Cve[]
): Promise<string> {
  const client = getGeminiClient();

  // Format articles for context
  const articlesContext = articles
    .map(
      (a, i) =>
        `${i + 1}. [${a.category?.toUpperCase() || "OTHER"}] [Threat: ${a.threat_score ?? "?"}] ${a.title}\n   Summary: ${a.ai_summary || a.content_snippet?.slice(0, 200) || "(no summary)"}\n   Source: ${a.source}`
    )
    .join("\n\n");

  const cvesContext = cves
    .map(
      (c) =>
        `- ${c.cve_id} (${c.severity || "?"}, CVSS ${c.cvss_score ?? "?"}) ${c.is_kev ? "[ACTIVELY EXPLOITED]" : ""} ${c.vendor || ""}/${c.product || ""}: ${c.description?.slice(0, 200) || ""}`
    )
    .join("\n");

  const userContent = `TOP THREAT ARTICLES (last 24 hours):

${articlesContext}

CRITICAL CVES (last 7 days):

${cvesContext}

Generate today's intelligence briefing.`;

  const response = await client.models.generateContent({
    model: AI_MODEL,
    contents: userContent,
    config: {
      systemInstruction: BRIEFING_SYSTEM_PROMPT,
      temperature: 0.4,
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error("Empty briefing response from Gemini");
  }

  return text;
}
