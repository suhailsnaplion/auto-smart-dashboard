const { MongoClient } = require('mongodb');
const uri = 'mongodb://ht-auto:v9eRtjZ0pO2qo0vB@htds-niche-prod-shard-00-00.7u45h.mongodb.net:27017,htds-niche-prod-shard-00-01.7u45h.mongodb.net:27017,htds-niche-prod-shard-00-02.7u45h.mongodb.net:27017/ht-vernacular?ssl=true&replicaSet=atlas-2elcsj-shard-0&authSource=admin&retryWrites=true&w=majority';

async function run() {
  const c = new MongoClient(uri);
  await c.connect();
  const db = c.db('ht-vernacular');

  // Sample doc to see field types
  const sample = await db.collection('lms_leads_campaign_v4').findOne(
    {},
    { projection: { createdDate: 1, state: 1, status: 1, source: 1, modelSlugName: 1 } }
  );
  console.log('Sample lead:', JSON.stringify(sample, null, 2));

  // Newest and oldest dates
  const newest = await db.collection('lms_leads_campaign_v4').findOne({}, { sort: { createdDate: -1 }, projection: { createdDate: 1 } });
  const oldest = await db.collection('lms_leads_campaign_v4').findOne({}, { sort: { createdDate: 1 }, projection: { createdDate: 1 } });
  console.log('Newest lead date:', newest && newest.createdDate);
  console.log('Oldest lead date:', oldest && oldest.createdDate);

  // Try a "this month" query manually
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  console.log('Start of month filter:', startOfMonth.toISOString());
  const thisMonthCount = await db.collection('lms_leads_campaign_v4').countDocuments({ createdDate: { $gte: startOfMonth } });
  console.log('Leads this month:', thisMonthCount);

  // By state this month
  const byState = await db.collection('lms_leads_campaign_v4').aggregate([
    { $match: { createdDate: { $gte: startOfMonth }, state: { $ne: null } } },
    { $group: { _id: '$state', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 10 }
  ]).toArray();
  console.log('By state this month:', JSON.stringify(byState, null, 2));

  await c.close();
}
run().catch(console.error);
