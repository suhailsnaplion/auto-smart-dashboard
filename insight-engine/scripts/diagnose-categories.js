/**
 * Test actual category distribution from MongoDB aggregation
 */
const { MongoClient } = require("mongodb");

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "ht-vernacular";

const src = { $ifNull: ["$source", ""] };
const match = (regex) => ({ $regexMatch: { input: src, regex, options: "i" } });

const switchExpr = {
  $switch: {
    branches: [
      { case: match("whatsapp"), then: "WhatsApp" },
      { case: match("^(social|ig|fb|facebook|social-ppc|social_google|social_sms|socialsouth|dfp|bannerads|social1|social2)"), then: "Paid" },
      { case: match("^htauto"), then: "Organic" },
      { case: match("^(echoht|echolm|echolh|htds|lm_site|ht_site)"), then: "Cross-sell" },
      { case: match("^competition"), then: "Competition" },
      { case: match("^referral"), then: "Referral" },
      { case: match("^sms"), then: "SMS" },
      { case: match("^email"), then: "Email" },
    ],
    default: "Other",
  },
};

async function run() {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 12000 });
  await client.connect();
  const db = client.db(dbName);
  const col = db.collection("lms_leads_campaign_v4");

  // A. Category distribution
  console.log("\n=== A. Category distribution (all-time delivered) ===");
  const cats = await col.aggregate([
    { $match: { success: true } },
    { $addFields: { sourceCategory: switchExpr } },
    { $group: { _id: "$sourceCategory", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]).toArray();
  cats.forEach((r) => console.log(`  ${String(r._id).padEnd(20)} ${r.count.toLocaleString()}`));

  // B. What sources fall into "Other"
  console.log("\n=== B. Sources mapping to 'Other' ===");
  const others = await col.aggregate([
    { $match: { success: true } },
    { $addFields: { sourceCategory: switchExpr } },
    { $match: { sourceCategory: "Other" } },
    { $group: { _id: "$source", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 20 },
  ]).toArray();
  others.forEach((r) => console.log(`  "${String(r._id).padEnd(50)} ${r.count.toLocaleString()}`));

  // C. Source field name check — does the collection actually have "source"?
  console.log("\n=== C. Sample doc field names ===");
  const sample = await col.findOne({ success: true });
  if (sample) console.log("  Fields:", Object.keys(sample).join(", "));

  await client.close();
}

run().catch((e) => { console.error(e.message); process.exit(1); });
