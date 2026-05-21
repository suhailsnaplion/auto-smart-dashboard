const { MongoClient } = require('mongodb');
const URI = 'mongodb://ht-auto:v9eRtjZ0pO2qo0vB@htds-niche-prod-shard-00-00.7u45h.mongodb.net:27017,htds-niche-prod-shard-00-01.7u45h.mongodb.net:27017,htds-niche-prod-shard-00-02.7u45h.mongodb.net:27017/ht-vernacular?ssl=true&replicaSet=atlas-2elcsj-shard-0&authSource=admin&retryWrites=true&w=majority&readPreference=secondaryPreferred';

async function main() {
  const client = new MongoClient(URI);
  await client.connect();
  const db = client.db('ht-vernacular');

  const sources = await db.collection('lms_leads_campaign_v4').distinct('source');
  console.log('Sources in lms_leads_campaign_v4:', JSON.stringify(sources));

  const count = await db.collection('lms_leads_campaign_v4').countDocuments({
    source: { $regex: 'whatsapp', $options: 'i' },
    createdDate: { $gte: new Date('2026-05-01'), $lt: new Date('2026-06-01') }
  });
  console.log('WhatsApp leads in May 2026:', count);

  const lmsSample = await db.collection('lms_leads').findOne({});
  console.log('lms_leads sample keys:', Object.keys(lmsSample || {}));

  await client.close();
}
main().catch(console.error);
