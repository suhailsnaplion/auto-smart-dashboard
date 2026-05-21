const { MongoClient } = require('mongodb');
const uri = 'mongodb://ht-auto:v9eRtjZ0pO2qo0vB@htds-niche-prod-shard-00-00.7u45h.mongodb.net:27017,htds-niche-prod-shard-00-01.7u45h.mongodb.net:27017,htds-niche-prod-shard-00-02.7u45h.mongodb.net:27017/ht-vernacular?ssl=true&replicaSet=atlas-2elcsj-shard-0&authSource=admin&retryWrites=true&w=majority&readPreference=secondaryPreferred';

async function check() {
  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db('ht-vernacular');

  // 1. Distinct source values in lms_leads_campaign_v4
  const sources = await db.collection('lms_leads_campaign_v4').distinct('source');
  console.log('Distinct sources:', JSON.stringify(sources));

  // 2. Count by source (all time)
  const bySrc = await db.collection('lms_leads_campaign_v4').aggregate([
    { $group: { _id: '$source', total: { $sum: 1 }, delivered: { $sum: { $cond: ['$success', 1, 0] } } } },
    { $sort: { total: -1 } }
  ], { maxTimeMS: 30000 }).toArray();
  console.log('By source:', JSON.stringify(bySrc, null, 2));

  // 3. Also check lms_leads source values for comparison
  const leadSources = await db.collection('lms_leads').distinct('source');
  console.log('lms_leads distinct sources:', JSON.stringify(leadSources));

  await client.close();
}
check().catch(console.error);
