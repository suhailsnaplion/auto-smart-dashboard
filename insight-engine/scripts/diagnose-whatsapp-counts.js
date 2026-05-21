/**
 * Diagnose WhatsApp lead counts across both collections
 * node scripts/diagnose-whatsapp-counts.js
 */
const { MongoClient } = require("mongodb");

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "ht-vernacular";

async function countByMonth(col, matchExtra = {}) {
  const sixMonthsAgo = new Date("2025-11-01");
  return col.aggregate([
    { $match: { createdDate: { $gte: sixMonthsAgo }, ...matchExtra } },
    { $group: {
        _id: { year: { $year: "$createdDate" }, month: { $month: "$createdDate" } },
        count: { $sum: 1 }
    }},
    { $sort: { "_id.year": 1, "_id.month": 1 } }
  ]).toArray();
}

async function run() {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 12000 });
  await client.connect();
  const db = client.db(dbName);

  // List all collections
  console.log("\n=== Collections in DB ===");
  const cols = await db.listCollections().toArray();
  cols.forEach(c => console.log(" ", c.name));

  // ── lms_leads_campaign_v4 ─────────────────────────────────────────────────
  const col4 = db.collection("lms_leads_campaign_v4");

  console.log("\n=== lms_leads_campaign_v4 — distinct source values (all) ===");
  const sources4 = await col4.distinct("source");
  console.log("  ", sources4);

  console.log("\n=== lms_leads_campaign_v4 — monthly WhatsApp (regex) ===");
  const wa4 = await countByMonth(col4, { source: { $regex: /whatsapp/i } });
  wa4.forEach(r => console.log(`  ${r._id.year}-${String(r._id.month).padStart(2,"0")}  ${r.count.toLocaleString()}`));

  console.log("\n=== lms_leads_campaign_v4 — ALL monthly totals (for reference) ===");
  const all4 = await countByMonth(col4);
  all4.forEach(r => console.log(`  ${r._id.year}-${String(r._id.month).padStart(2,"0")}  ${r.count.toLocaleString()}`));

  // ── lms_leads ─────────────────────────────────────────────────────────────
  const col = db.collection("lms_leads");

  console.log("\n=== lms_leads — distinct source values (sample) ===");
  const sources = await col.distinct("source");
  console.log("  ", sources.slice(0, 40));

  console.log("\n=== lms_leads — monthly WhatsApp (regex) ===");
  const wa = await countByMonth(col, { source: { $regex: /whatsapp/i } });
  wa.forEach(r => console.log(`  ${r._id.year}-${String(r._id.month).padStart(2,"0")}  ${r.count.toLocaleString()}`));

  console.log("\n=== lms_leads — ALL monthly totals (for reference) ===");
  const all = await countByMonth(col);
  all.forEach(r => console.log(`  ${r._id.year}-${String(r._id.month).padStart(2,"0")}  ${r.count.toLocaleString()}`));

  // ── Check medium field too ─────────────────────────────────────────────────
  console.log("\n=== lms_leads — monthly WhatsApp by medium field (regex) ===");
  const waMed = await countByMonth(col, { medium: { $regex: /whatsapp/i } });
  waMed.forEach(r => console.log(`  ${r._id.year}-${String(r._id.month).padStart(2,"0")}  ${r.count.toLocaleString()}`));

  console.log("\n=== lms_leads_campaign_v4 — monthly WhatsApp by medium field (regex) ===");
  const waMed4 = await countByMonth(col4, { medium: { $regex: /whatsapp/i } });
  waMed4.forEach(r => console.log(`  ${r._id.year}-${String(r._id.month).padStart(2,"0")}  ${r.count.toLocaleString()}`));

  // ── Check if source+medium combo matters ──────────────────────────────────
  console.log("\n=== lms_leads — source OR medium contains whatsapp ===");
  const waEither = await countByMonth(col, {
    $or: [{ source: { $regex: /whatsapp/i } }, { medium: { $regex: /whatsapp/i } }]
  });
  waEither.forEach(r => console.log(`  ${r._id.year}-${String(r._id.month).padStart(2,"0")}  ${r.count.toLocaleString()}`));

  console.log("\n=== lms_leads_campaign_v4 — source OR medium contains whatsapp ===");
  const waEither4 = await countByMonth(col4, {
    $or: [{ source: { $regex: /whatsapp/i } }, { medium: { $regex: /whatsapp/i } }]
  });
  waEither4.forEach(r => console.log(`  ${r._id.year}-${String(r._id.month).padStart(2,"0")}  ${r.count.toLocaleString()}`));

  // Sample a lms_leads doc for field shape
  console.log("\n=== lms_leads — sample doc fields ===");
  const sampleDoc = await col.findOne({});
  if (sampleDoc) console.log("  fields:", Object.keys(sampleDoc).join(", "));

  await client.close();
}

run().catch(e => { console.error(e.message); process.exit(1); });
