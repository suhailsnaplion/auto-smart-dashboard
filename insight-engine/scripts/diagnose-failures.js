/**
 * Diagnose failure fields in lms_leads_campaign_v4
 * Run: MONGODB_URI=... MONGODB_DB=... node scripts/diagnose-failures.js
 */
const { MongoClient } = require("mongodb");

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "ht-vernacular";

const may1 = new Date("2026-05-01");
const jun1 = new Date("2026-06-01");

async function run() {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 12000 });
  await client.connect();
  const db = client.db(dbName);
  const col = db.collection("lms_leads_campaign_v4");

  // A. Sample a failed document — show all fields
  console.log("\n=== A. Sample FAILED document (success=false) ===");
  const failedDoc = await col.findOne({ success: false });
  if (failedDoc) console.log(JSON.stringify(failedDoc, null, 2));
  else console.log("  No failed docs found");

  // B. Sample a failed document with a reason/status field
  console.log("\n=== B. All unique top-level field names across 10 failed docs ===");
  const failedSample = await col.find({ success: false }).limit(10).toArray();
  const allKeys = new Set();
  failedSample.forEach(d => Object.keys(d).forEach(k => allKeys.add(k)));
  console.log("  Fields:", Array.from(allKeys).join(", "));

  // C. Distinct values of 'status' field for failed leads
  console.log("\n=== C. Distinct 'status' values for failed leads ===");
  const statuses = await col.distinct("status", { success: false });
  console.log("  ", statuses);

  // D. Distinct values of 'campaignFlow' (may contain failure reason)
  console.log("\n=== D. Distinct 'campaignFlow' values for failed leads (top 20 by count) ===");
  const flows = await col.aggregate([
    { $match: { success: false } },
    { $group: { _id: "$campaignFlow", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 20 }
  ]).toArray();
  flows.forEach(r => console.log(`  "${r._id}"  count=${r.count.toLocaleString()}`));

  // E. All field names that contain "fail" or "reason" or "error" or "reject"
  console.log("\n=== E. Check for any field containing fail/reason/error/reject ===");
  const allFailDocs = await col.find({ success: false }).limit(50).toArray();
  const relevantKeys = new Set();
  allFailDocs.forEach(d => {
    Object.keys(d).forEach(k => {
      if (/fail|reason|error|reject|status|note|message|code/i.test(k)) relevantKeys.add(k);
    });
  });
  console.log("  Relevant fields:", Array.from(relevantKeys).join(", "));

  // F. For each relevant field, show distinct values
  for (const key of relevantKeys) {
    console.log(`\n=== F. Distinct values of '${key}' for failed leads (top 15) ===`);
    const vals = await col.aggregate([
      { $match: { success: false } },
      { $group: { _id: `$${key}`, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 15 }
    ]).toArray();
    vals.forEach(r => console.log(`  "${r._id}"  ${r.count.toLocaleString()}`));
  }

  // G. May 2026 — total failed leads per target model (using known slugs)
  console.log("\n=== G. May 2026 — failed leads per modelSlugName (top 20) ===");
  const modelFails = await col.aggregate([
    { $match: { success: false, createdDate: { $gte: may1, $lt: jun1 } } },
    { $group: { _id: "$modelSlugName", failed: { $sum: 1 } } },
    { $sort: { failed: -1 } },
    { $limit: 20 }
  ]).toArray();
  modelFails.forEach(r => console.log(`  "${r._id}"  failed=${r.failed.toLocaleString()}`));

  // H. May 2026 — failed leads per campaign (top 20)
  console.log("\n=== H. May 2026 — failed leads per campaign (top 20) ===");
  const campFails = await col.aggregate([
    { $match: { success: false, createdDate: { $gte: may1, $lt: jun1 } } },
    { $group: { _id: "$campaign", failed: { $sum: 1 } } },
    { $sort: { failed: -1 } },
    { $limit: 20 }
  ]).toArray();
  campFails.forEach(r => console.log(`  "${r._id}"  failed=${r.failed.toLocaleString()}`));

  await client.close();
}

run().catch(e => { console.error(e.message); process.exit(1); });
