const { MongoClient } = require("mongodb");
const client = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 12000 });
client.connect().then(async () => {
  const col = client.db(process.env.MONGODB_DB || "ht-vernacular").collection("lms_leads");
  const sixAgo = new Date("2025-11-01");
  const waFilter = { source: { $regex: /whatsapp/i } };

  const doc = await col.findOne(waFilter);
  console.log("Sample WA doc fields:", Object.keys(doc || {}));
  console.log(JSON.stringify(doc, null, 2));

  const mediums = await col.distinct("medium", waFilter);
  console.log("Mediums:", mediums.slice(0, 30));

  const models = await col.aggregate([
    { $match: { ...waFilter, createdDate: { $gte: sixAgo } } },
    { $group: { _id: "$modelSlugName", count: { $sum: 1 } } },
    { $sort: { count: -1 } }, { $limit: 20 }
  ]).toArray();
  console.log("Top models:");
  models.forEach(r => console.log(" ", r._id, r.count));
  await client.close();
}).catch(e => { console.error(e.message); process.exit(1); });
