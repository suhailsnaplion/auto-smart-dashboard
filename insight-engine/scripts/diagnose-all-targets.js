/**
 * Diagnose exact slug/campaign names for all broken targets
 * Run: MONGODB_URI=... MONGODB_DB=... node scripts/diagnose-all-targets.js
 */
const { MongoClient } = require("mongodb");

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "ht-vernacular";

async function section(title) { console.log(`\n${"═".repeat(60)}\n${title}\n${"═".repeat(60)}`); }

async function run() {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 12000 });
  await client.connect();
  const db = client.db(dbName);
  const col = db.collection("lms_leads_campaign_v4");

  // ── 1. Jeeto Strong ──────────────────────────────────────────────────────
  await section("1. Jeeto Strong — modelSlugName + campaign");
  const jeeto = await col.aggregate([
    { $match: { success: true } },
    { $match: { $or: [
      { modelSlugName: { $regex: /jeeto/i } },
      { campaign: { $regex: /jeeto/i } }
    ]}},
    { $group: { _id: { modelSlugName: "$modelSlugName", campaign: "$campaign" }, delivered: { $sum: 1 } } },
    { $sort: { delivered: -1 } }, { $limit: 20 }
  ]).toArray();
  jeeto.forEach(r => console.log(`  slug="${r._id.modelSlugName}"  campaign="${r._id.campaign}"  del=${r.delivered}`));

  // ── 2. Hero Fincorp — campaign starts with Herofincorp ───────────────────
  await section("2. Hero Fincorp — all campaign names starting Herofincorp");
  const hfCampaigns = await col.aggregate([
    { $match: { success: true, campaign: { $regex: /^herofincorp/i } } },
    { $group: { _id: "$campaign", delivered: { $sum: 1 } } },
    { $sort: { delivered: -1 } }, { $limit: 30 }
  ]).toArray();
  hfCampaigns.forEach(r => console.log(`  campaign="${r._id}"  del=${r.delivered}`));
  const hfTotal = hfCampaigns.reduce((s, r) => s + r.delivered, 0);
  console.log(`  TOTAL: ${hfTotal.toLocaleString()}`);

  // Also check what month has data
  await section("2b. Hero Fincorp — current month (May 2026) check");
  const may1 = new Date("2026-05-01");
  const jun1 = new Date("2026-06-01");
  const hfMay = await col.aggregate([
    { $match: { success: true, campaign: { $regex: /^herofincorp/i }, createdDate: { $gte: may1, $lt: jun1 } } },
    { $group: { _id: "$campaign", delivered: { $sum: 1 } } },
    { $sort: { delivered: -1 } }
  ]).toArray();
  hfMay.forEach(r => console.log(`  campaign="${r._id}"  del=${r.delivered}`));
  if (hfMay.length === 0) console.log("  (no Herofincorp leads in May 2026)");
  console.log(`  MAY TOTAL: ${hfMay.reduce((s, r) => s + r.delivered, 0).toLocaleString()}`);

  // What date range does Herofincorp data span?
  await section("2c. Hero Fincorp — date range of data");
  const hfDates = await col.aggregate([
    { $match: { campaign: { $regex: /^herofincorp/i } } },
    { $group: { _id: null, minDate: { $min: "$createdDate" }, maxDate: { $max: "$createdDate" }, count: { $sum: 1 } } }
  ]).toArray();
  hfDates.forEach(r => console.log(`  minDate=${r.minDate}  maxDate=${r.maxDate}  totalDocs=${r.count}`));

  // ── 3. Revolt ─────────────────────────────────────────────────────────────
  await section("3. Revolt — modelSlugName + campaign names");
  const revolt = await col.aggregate([
    { $match: { success: true } },
    { $match: { $or: [
      { modelSlugName: { $regex: /revolt/i } },
      { campaign: { $regex: /revolt/i } }
    ]}},
    { $group: { _id: { modelSlugName: "$modelSlugName", campaign: "$campaign" }, delivered: { $sum: 1 } } },
    { $sort: { delivered: -1 } }, { $limit: 20 }
  ]).toArray();
  revolt.forEach(r => console.log(`  slug="${r._id.modelSlugName}"  campaign="${r._id.campaign}"  del=${r.delivered}`));

  await section("3b. Revolt — May 2026 only");
  const revoltMay = await col.aggregate([
    { $match: { success: true, createdDate: { $gte: may1, $lt: jun1 } } },
    { $match: { $or: [
      { modelSlugName: { $regex: /revolt/i } },
      { campaign: { $regex: /revolt/i } }
    ]}},
    { $group: { _id: { modelSlugName: "$modelSlugName", campaign: "$campaign" }, delivered: { $sum: 1 } } },
    { $sort: { delivered: -1 } }
  ]).toArray();
  revoltMay.forEach(r => console.log(`  slug="${r._id.modelSlugName}"  campaign="${r._id.campaign}"  del=${r.delivered}`));
  if (revoltMay.length === 0) console.log("  (no Revolt leads in May 2026)");

  // ── 4. TVS IQube — non-Herofincorp, direct TVS campaigns ─────────────────
  await section("4. TVS IQube — all campaign names (iqube)");
  const iqube = await col.aggregate([
    { $match: { success: true, campaign: { $regex: /iqube/i } } },
    { $group: { _id: "$campaign", delivered: { $sum: 1 } } },
    { $sort: { delivered: -1 } }
  ]).toArray();
  iqube.forEach(r => console.log(`  campaign="${r._id}"  del=${r.delivered}`));

  await section("4b. TVS IQube — May 2026 by campaign");
  const iqubeMay = await col.aggregate([
    { $match: { success: true, campaign: { $regex: /iqube/i }, createdDate: { $gte: may1, $lt: jun1 } } },
    { $group: { _id: "$campaign", delivered: { $sum: 1 } } },
    { $sort: { delivered: -1 } }
  ]).toArray();
  iqubeMay.forEach(r => console.log(`  campaign="${r._id}"  del=${r.delivered}`));
  if (iqubeMay.length === 0) console.log("  (no IQube leads in May 2026)");

  // ── 5. Bolero Classic ─────────────────────────────────────────────────────
  await section("5. Bolero Classic — modelSlugName + campaign");
  const bolero = await col.aggregate([
    { $match: { success: true } },
    { $match: { $or: [
      { modelSlugName: { $regex: /bolero.*(classic|neo)/i } },
      { campaign: { $regex: /bolero.*(classic|neo)/i } }
    ]}},
    { $group: { _id: { modelSlugName: "$modelSlugName", campaign: "$campaign" }, delivered: { $sum: 1 } } },
    { $sort: { delivered: -1 } }, { $limit: 20 }
  ]).toArray();
  bolero.forEach(r => console.log(`  slug="${r._id.modelSlugName}"  campaign="${r._id.campaign}"  del=${r.delivered}`));

  await section("5b. Bolero Classic — May 2026 by modelSlugName");
  const boleroMay = await col.aggregate([
    { $match: { success: true, createdDate: { $gte: may1, $lt: jun1 } } },
    { $match: { $or: [
      { modelSlugName: { $regex: /bolero/i } },
    ]}},
    { $group: { _id: { modelSlugName: "$modelSlugName" }, delivered: { $sum: 1 } } },
    { $sort: { delivered: -1 } }
  ]).toArray();
  boleroMay.forEach(r => console.log(`  slug="${r._id.modelSlugName}"  del=${r.delivered}`));
  if (boleroMay.length === 0) console.log("  (no Bolero leads in May 2026)");

  // ── 6. Date range sanity check ────────────────────────────────────────────
  await section("6. Overall date range in lms_leads_campaign_v4");
  const dateRange = await col.aggregate([
    { $group: { _id: null, minDate: { $min: "$createdDate" }, maxDate: { $max: "$createdDate" }, total: { $sum: 1 } } }
  ]).toArray();
  dateRange.forEach(r => console.log(`  minDate=${r.minDate}  maxDate=${r.maxDate}  totalDocs=${r.total}`));

  await section("6b. Monthly volume in collection");
  const monthly = await col.aggregate([
    { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$createdDate" } }, count: { $sum: 1 }, delivered: { $sum: { $cond: ["$success", 1, 0] } } } },
    { $sort: { _id: -1 } }, { $limit: 12 }
  ]).toArray();
  monthly.forEach(r => console.log(`  ${r._id}  total=${r.count.toLocaleString()}  delivered=${r.delivered.toLocaleString()}`));

  await client.close();
}

run().catch(e => { console.error(e.message); process.exit(1); });
