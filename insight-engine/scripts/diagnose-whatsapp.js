/**
 * Diagnose WhatsApp lead fields
 * node scripts/diagnose-whatsapp.js
 */
const { MongoClient } = require("mongodb");

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "ht-vernacular";

async function run() {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 12000 });
  await client.connect();
  const db = client.db(dbName);
  const col = db.collection("lms_leads_campaign_v4");

  // A. Sample a WhatsApp lead — show all fields
  console.log("\n=== A. Sample WhatsApp lead ===");
  const doc = await col.findOne({ source: { $regex: /whatsapp/i } });
  if (doc) console.log(JSON.stringify(doc, null, 2));
  else console.log("No whatsapp docs found");

  // B. Distinct source values containing "whatsapp"
  console.log("\n=== B. Distinct source values with 'whatsapp' ===");
  const sources = await col.distinct("source");
  sources.filter(s => s && s.toLowerCase().includes("whatsapp")).forEach(s => console.log(" ", s));

  // C. Does 'whatsappSource' field exist?
  console.log("\n=== C. Distinct 'whatsappSource' values (top 15) ===");
  const wsSources = await col.aggregate([
    { $match: { whatsappSource: { $exists: true } } },
    { $group: { _id: "$whatsappSource", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 15 }
  ]).toArray();
  if (wsSources.length === 0) console.log("  Field 'whatsappSource' does not exist or is always null");
  else wsSources.forEach(r => console.log(`  "${r._id}"  ${r.count.toLocaleString()}`));

  // D. Month-on-month WhatsApp leads for last 6 months
  console.log("\n=== D. Monthly WhatsApp lead count (last 6 months) ===");
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
  const monthly = await col.aggregate([
    { $match: { source: { $regex: /whatsapp/i }, createdDate: { $gte: sixMonthsAgo } } },
    { $group: {
        _id: { year: { $year: "$createdDate" }, month: { $month: "$createdDate" } },
        count: { $sum: 1 }
    }},
    { $sort: { "_id.year": 1, "_id.month": 1 } }
  ]).toArray();
  monthly.forEach(r => console.log(`  ${r._id.year}-${String(r._id.month).padStart(2,"0")}  ${r.count.toLocaleString()}`));

  // E. Top 20 models by WhatsApp leads
  console.log("\n=== E. Top 20 models by WhatsApp leads (all time) ===");
  const models = await col.aggregate([
    { $match: { source: { $regex: /whatsapp/i } } },
    { $group: { _id: "$modelSlugName", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 20 }
  ]).toArray();
  models.forEach(r => console.log(`  "${r._id}"  ${r.count.toLocaleString()}`));

  // F. Check for 'medium' field on whatsapp leads
  console.log("\n=== F. Distinct 'medium' values for WhatsApp leads ===");
  const mediums = await col.distinct("medium", { source: { $regex: /whatsapp/i } });
  console.log("  ", mediums);

  // G. All field names on WhatsApp docs
  console.log("\n=== G. All field names across 20 WhatsApp docs ===");
  const waDocs = await col.find({ source: { $regex: /whatsapp/i } }).limit(20).toArray();
  const allKeys = new Set();
  waDocs.forEach(d => Object.keys(d).forEach(k => allKeys.add(k)));
  console.log("  Fields:", Array.from(allKeys).join(", "));

  // H. If whatsappSource exists, month x whatsappSource breakdown
  console.log("\n=== H. Month x whatsappSource distribution (last 6m) ===");
  const waSource = await col.aggregate([
    { $match: { source: { $regex: /whatsapp/i }, createdDate: { $gte: sixMonthsAgo }, whatsappSource: { $exists: true } } },
    { $group: {
        _id: { year: { $year: "$createdDate" }, month: { $month: "$createdDate" }, ws: "$whatsappSource" },
        count: { $sum: 1 }
    }},
    { $sort: { "_id.year": 1, "_id.month": 1, count: -1 } }
  ]).toArray();
  if (waSource.length === 0) console.log("  No data (field missing or always null)");
  else waSource.forEach(r => console.log(`  ${r._id.year}-${String(r._id.month).padStart(2,"0")}  ws="${r._id.ws}"  ${r.count.toLocaleString()}`));

  await client.close();
}

run().catch(e => { console.error(e.message); process.exit(1); });
