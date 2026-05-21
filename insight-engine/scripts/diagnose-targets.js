/**
 * Diagnose: what source values exist, and what slugs match IQube / Hero Fincorp
 * Run: MONGODB_URI=... MONGODB_DB=... node scripts/diagnose-targets.js
 */
const { MongoClient } = require("mongodb");

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "ht-vernacular";

async function run() {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 10000 });
  await client.connect();
  const db = client.db(dbName);

  const col = db.collection("lms_leads_campaign_v4");

  // ── A. Top source values (all-time, delivered only) ──────────────────────
  console.log("\n═══ A. Top 30 source values in delivered leads ═══");
  const sources = await col
    .aggregate([
      { $match: { success: true } },
      { $group: { _id: "$source", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 30 },
    ])
    .toArray();
  sources.forEach((r) =>
    console.log(`  ${String(r._id).padEnd(40)} ${r.count.toLocaleString()}`)
  );

  // ── B. Top campaign slug values ───────────────────────────────────────────
  console.log("\n═══ B. Distinct campaign values (top 50 by volume) ═══");
  const campaigns = await col
    .aggregate([
      { $match: { success: true } },
      { $group: { _id: "$campaign", delivered: { $sum: 1 } } },
      { $sort: { delivered: -1 } },
      { $limit: 50 },
    ])
    .toArray();
  campaigns.forEach((r) =>
    console.log(`  ${String(r._id).padEnd(60)} ${r.delivered.toLocaleString()}`)
  );

  // ── C. Slugs that look like IQube ────────────────────────────────────────
  console.log("\n═══ C. modelSlugName values containing 'iqube' ═══");
  const iqubeSlugs = await col
    .aggregate([
      { $match: { success: true, modelSlugName: { $regex: /iqube/i } } },
      { $group: { _id: "$modelSlugName", delivered: { $sum: 1 } } },
      { $sort: { delivered: -1 } },
    ])
    .toArray();
  iqubeSlugs.forEach((r) =>
    console.log(`  modelSlugName="${r._id}"  delivered=${r.delivered}`)
  );
  if (iqubeSlugs.length === 0) console.log("  (none found)");

  // ── D. Campaign field values containing 'iqube' ──────────────────────────
  console.log("\n═══ D. campaign field values containing 'iqube' ═══");
  const iqubeCampaigns = await col
    .aggregate([
      { $match: { success: true, campaign: { $regex: /iqube/i } } },
      { $group: { _id: "$campaign", delivered: { $sum: 1 } } },
      { $sort: { delivered: -1 } },
    ])
    .toArray();
  iqubeCampaigns.forEach((r) =>
    console.log(`  campaign="${r._id}"  delivered=${r.delivered}`)
  );
  if (iqubeCampaigns.length === 0) console.log("  (none found)");

  // ── E. Hero Fincorp slugs ─────────────────────────────────────────────────
  console.log("\n═══ E. modelSlugName values containing 'hero' or 'fincorp' ═══");
  const heroSlugs = await col
    .aggregate([
      { $match: { success: true, modelSlugName: { $regex: /hero|fincorp/i } } },
      { $group: { _id: "$modelSlugName", delivered: { $sum: 1 } } },
      { $sort: { delivered: -1 } },
      { $limit: 20 },
    ])
    .toArray();
  heroSlugs.forEach((r) =>
    console.log(`  modelSlugName="${r._id}"  delivered=${r.delivered}`)
  );
  if (heroSlugs.length === 0) console.log("  (none found)");

  // ── F. Campaign field values containing 'hero' or 'fincorp' ──────────────
  console.log("\n═══ F. campaign field containing 'hero' or 'fincorp' ═══");
  const heroCampaigns = await col
    .aggregate([
      { $match: { success: true, campaign: { $regex: /hero|fincorp/i } } },
      { $group: { _id: "$campaign", delivered: { $sum: 1 } } },
      { $sort: { delivered: -1 } },
      { $limit: 20 },
    ])
    .toArray();
  heroCampaigns.forEach((r) =>
    console.log(`  campaign="${r._id}"  delivered=${r.delivered}`)
  );
  if (heroCampaigns.length === 0) console.log("  (none found)");

  // ── G. Sample 5 IQube documents — show ALL fields ────────────────────────
  console.log("\n═══ G. Sample 5 IQube leads — key fields ═══");
  const sample = await col
    .find({ success: true, campaign: { $regex: /iqube/i } })
    .limit(5)
    .project({ campaign: 1, modelSlugName: 1, source: 1, medium: 1, success: 1, _id: 0 })
    .toArray();
  sample.forEach((r) => console.log("  ", JSON.stringify(r)));
  if (sample.length === 0) {
    const sample2 = await col
      .find({ success: true, modelSlugName: { $regex: /iqube/i } })
      .limit(5)
      .project({ campaign: 1, modelSlugName: 1, source: 1, medium: 1, success: 1, _id: 0 })
      .toArray();
    sample2.forEach((r) => console.log("  ", JSON.stringify(r)));
  }

  // ── H. What field is used to match targets? ───────────────────────────────
  console.log("\n═══ H. Top modelSlugName values overall ═══");
  const topModels = await col
    .aggregate([
      { $match: { success: true } },
      { $group: { _id: "$modelSlugName", delivered: { $sum: 1 } } },
      { $sort: { delivered: -1 } },
      { $limit: 20 },
    ])
    .toArray();
  topModels.forEach((r) =>
    console.log(`  "${String(r._id).padEnd(50)} ${r.delivered}`)
  );

  await client.close();
}

run().catch((e) => { console.error(e.message); process.exit(1); });
