const feeds = [
  "https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json",
  "https://raw.githubusercontent.com/cisagov/kev-data/main/known_exploited_vulnerabilities.json",
];

type Entry = {
  dateAdded: string;
  vendorProject: string;
  product: string;
  cveID: string;
  knownRansomwareCampaignUse: string;
};

export async function GET() {
  for (const feed of feeds) {
    try {
      const response = await fetch(feed, {
        next: { revalidate: 900 },
        signal: AbortSignal.timeout(6000),
      });
      if (!response.ok) continue;
      const { dateReleased, vulnerabilities } = await response.json();
      if (!Array.isArray(vulnerabilities) || !Number.isFinite(Date.parse(dateReleased))) continue;
      const entries: Entry[] = vulnerabilities.filter(row =>
        row && /^CVE-\d{4}-\d+$/.test(row.cveID) && /^\d{4}-\d{2}-\d{2}$/.test(row.dateAdded)
        && typeof row.vendorProject === "string" && typeof row.product === "string"
      );
      if (!entries.length) continue;
      entries.sort((a,b) => b.dateAdded.localeCompare(a.dateAdded));
      const daily: Record<string,number> = {};
      for (const entry of entries) daily[entry.dateAdded] = (daily[entry.dateAdded] ?? 0) + 1;
      return Response.json({
        released: dateReleased,
        total: entries.length,
        ransomware: entries.filter(e => e.knownRansomwareCampaignUse === "Known").length,
        daily,
        recent: entries.slice(0,6).map(e => ({
          id: e.cveID, added: e.dateAdded, vendor: e.vendorProject, product: e.product,
        })),
      });
    } catch {
      // The second URL is CISA's official mirror.
    }
  }
  return Response.json({ error: "Catalog unavailable" }, { status: 503 });
}
