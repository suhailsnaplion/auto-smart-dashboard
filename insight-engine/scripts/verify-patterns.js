/**
 * Verify fixed patterns return correct numbers for May 2026
 */
const { MongoClient } = require("mongodb");

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "ht-vernacular";

const may1 = new Date("2026-05-01");
const jun1 = new Date("2026-06-01");

function matchesPatterns(slug, patterns) {
  const s = (slug ?? "").toLowerCase();
  return patterns.some((p) => {
    const pl = p.toLowerCase();
    if (pl.endsWith("*")) return s.startsWith(pl.slice(0, -1));
    return s === pl;
  });
}

async function run() {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 12000 });
  await client.connect();
  const db = client.db(dbName);
  const col = db.collection("lms_leads_campaign_v4");

  const dateMatch = { createdDate: { $gte: may1, $lt: jun1 }, success: true };

  // Get all delivered by modelSlug and campaign for May
  const [bySlug, byCampaign] = await Promise.all([
    col.aggregate([
      { $match: dateMatch },
      { $group: { _id: "$modelSlugName", delivered: { $sum: 1 } } },
    ]).toArray(),
    col.aggregate([
      { $match: dateMatch },
      { $group: { _id: "$campaign", delivered: { $sum: 1 } } },
    ]).toArray(),
  ]);

  const slugMap = new Map(bySlug.map(r => [(r._id ?? "").toLowerCase(), r.delivered]));
  const campaignMap = new Map(byCampaign.map(r => [(r._id ?? "").toLowerCase(), r.delivered]));

  const targets = [
    { label: "TVS IQube (non-Herofincorp)", patterns: ["tvs_iqube*", "tvs_iqubeelectric*"], field: "campaign" },
    { label: "Hero Fincorp – Any model", patterns: ["herofincorp*"], field: "campaign" },
    { label: "Mahindra Bolero (Neo)", patterns: ["mahindra_boleroneo"], field: "modelSlug" },
    { label: "Mahindra Bolero Classic", patterns: ["mahindra bolero classic*"], field: "campaign" },
    { label: "Mahindra LMM – Jeeto Strong", patterns: ["mahindra_jeeto"], field: "modelSlug" },
    { label: "Revolt (all)", patterns: ["revoltmotors_*"], field: "modelSlug" },
    { label: "Mahindra LMM – Treo Plus", patterns: ["mahindra_treo-plus", "mahindra_treo*"], field: "modelSlug" },
    { label: "Mahindra LMM – UDO", patterns: ["mahindra_udo*"], field: "modelSlug" },
    { label: "Mahindra LMM – Zeo", patterns: ["mahindra_zeo*"], field: "modelSlug" },
    { label: "Mahindra LMM – E-Alfa", patterns: ["mahindra_e-alfa*"], field: "modelSlug" },
  ];

  console.log("\n=== May 2026 delivered counts with FIXED patterns ===\n");
  console.log("Target".padEnd(40) + "Field".padEnd(12) + "Patterns".padEnd(40) + "Delivered");
  console.log("─".repeat(110));

  for (const t of targets) {
    const map = t.field === "campaign" ? campaignMap : slugMap;
    let delivered = 0;
    const matched = [];
    for (const [k, v] of map.entries()) {
      if (matchesPatterns(k, t.patterns)) {
        delivered += v;
        matched.push(`${k}=${v}`);
      }
    }
    console.log(
      t.label.padEnd(40) +
      t.field.padEnd(12) +
      t.patterns.join(", ").slice(0, 38).padEnd(40) +
      delivered.toLocaleString()
    );
    if (matched.length > 0 && matched.length <= 5) {
      matched.forEach(m => console.log("    → " + m));
    } else if (matched.length > 5) {
      console.log(`    → ${matched.length} matches`);
    }
  }

  await client.close();
}

run().catch(e => { console.error(e.message); process.exit(1); });
