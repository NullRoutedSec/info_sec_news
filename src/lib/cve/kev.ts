const KEV_URL =
  "https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json";

export interface KevEntry {
  cveID: string;
  vendorProject: string;
  product: string;
  vulnerabilityName: string;
  dateAdded: string;
  shortDescription: string;
  requiredAction: string;
  dueDate: string;
  knownRansomwareCampaignUse?: string;
}

interface KevCatalog {
  catalogVersion?: string;
  dateReleased?: string;
  count?: number;
  vulnerabilities: KevEntry[];
}

export async function fetchKevCatalog(): Promise<KevEntry[]> {
  const response = await fetch(KEV_URL, {
    headers: {
      "User-Agent": "InfoSecNews/1.0 (Cybersecurity Aggregator)",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`CISA KEV returned ${response.status}`);
  }

  const data: KevCatalog = await response.json();
  return data.vulnerabilities || [];
}
