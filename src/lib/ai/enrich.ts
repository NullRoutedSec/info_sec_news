import { Type } from "@google/genai";
import { z } from "zod";
import { getGeminiClient, AI_MODEL } from "./client";

export const EnrichmentSchema = z.object({
  summary: z.string(),
  threat_score: z.number().int().min(1).max(100),
  relevance_score: z.number().int().min(1).max(100),
  category: z.enum([
    "malware",
    "vulnerability",
    "apt",
    "data-breach",
    "policy",
    "tools",
    "other",
  ]),
  country_code: z
    .string()
    .nullable()
    .describe("ISO 3166-1 alpha-2 country code or null if no country relevant"),
  country_name: z.string().nullable(),
});

export type EnrichmentResult = z.infer<typeof EnrichmentSchema>;

const SYSTEM_PROMPT = `You are a senior cybersecurity intelligence analyst. Given a news article, produce a structured analysis with four fields:

1. summary: A precise 2-3 sentence TL;DR written in formal intel-briefing style. Use technical terminology. No fluff, no preamble. Lead with the most important fact.

2. threat_score (1-100): How dangerous or urgent is the threat?
   - 1-19: Informational, low impact (general news, opinion)
   - 20-49: Notable but not urgent (industry news, minor incidents)
   - 50-79: Significant threat (active campaigns, important CVEs, major breaches)
   - 80-100: Critical (zero-days under active exploitation, mass-impact breaches, nation-state activity)

3. relevance_score (1-100): How relevant to a security professional's daily work?
   - 1-19: General audience / non-technical
   - 20-49: Tangentially relevant
   - 50-79: Directly relevant to most security pros
   - 80-100: Critical reading for the field

4. category: Pick exactly one:
   - malware: malware analysis, new strains, ransomware
   - vulnerability: CVEs, patches, vulnerability research
   - apt: nation-state actors, APT campaigns
   - data-breach: breach disclosures, data leaks
   - policy: regulation, law, government policy
   - tools: security tools, frameworks, defensive tech
   - other: anything that doesn't fit cleanly

5. country_code: ISO 3166-1 alpha-2 code (2 letters, uppercase) of the PRIMARY country involved.
   Priority order:
   - Country of the threat actor / attacker (e.g. "Russian APT" → RU)
   - Country of the victim / target (e.g. "U.S. healthcare provider hacked" → US)
   - Country where vendor/company is headquartered if neither above applies
   Return null if no specific country is identifiable (generic vulnerability, opinion piece, etc.)
   Examples: US, RU, CN, IR, KP, GB, DE, FR, IL, IN, BR, AU, JP, UA

6. country_name: Full English country name matching the code, or null.`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    summary: { type: Type.STRING },
    threat_score: { type: Type.INTEGER },
    relevance_score: { type: Type.INTEGER },
    category: {
      type: Type.STRING,
      enum: [
        "malware",
        "vulnerability",
        "apt",
        "data-breach",
        "policy",
        "tools",
        "other",
      ],
    },
    country_code: { type: Type.STRING, nullable: true },
    country_name: { type: Type.STRING, nullable: true },
  },
  required: [
    "summary",
    "threat_score",
    "relevance_score",
    "category",
    "country_code",
    "country_name",
  ],
  propertyOrdering: [
    "summary",
    "threat_score",
    "relevance_score",
    "category",
    "country_code",
    "country_name",
  ],
};

export async function enrichArticle(article: {
  title: string;
  content_snippet: string | null;
  source: string;
}): Promise<EnrichmentResult> {
  const client = getGeminiClient();

  // Cap input lengths to bound prompt-injection blast radius and token cost.
  // The schema-constrained JSON output already limits what an attacker can produce.
  const safeTitle = article.title.slice(0, 300);
  const safeContent = (article.content_snippet || "").slice(0, 2000);

  const userContent = `SOURCE: ${article.source}
TITLE: ${safeTitle}
CONTENT: ${safeContent || "(no excerpt available)"}`;

  const response = await client.models.generateContent({
    model: AI_MODEL,
    contents: userContent,
    config: {
      systemInstruction: SYSTEM_PROMPT,
      responseMimeType: "application/json",
      responseSchema: RESPONSE_SCHEMA,
      temperature: 0.3,
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error("Empty response from Gemini");
  }

  const parsed = JSON.parse(text);
  return EnrichmentSchema.parse(parsed);
}
