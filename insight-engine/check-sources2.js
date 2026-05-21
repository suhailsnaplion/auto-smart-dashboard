const { MongoClient } = require('mongodb');
const uri = 'mongodb://ht-auto:v9eRtjZ0pO2qo0vB@htds-niche-prod-shard-00-00.7u45h.mongodb.net:27017,htds-niche-prod-shard-00-01.7u45h.mongodb.net:27017,htds-niche-prod-shard-00-02.7u45h.mongodb.net:27017/ht-vernacular?ssl=true&replicaSet=atlas-2elcsj-shard-0&authSource=admin&retryWrites=true&w=majority&readPreference=secondaryPreferred';

// Legitimate source patterns (whitelist)
const LEGIT_PATTERN = /^(whatsapp|facebook|fb|instagram|ig|social|google|htauto|ht_site|lm_site|echoht|echolh|echolm|htds|sms|email|referral|dfp|bannerads|online|admitad|competition|parkplus|youtube|flipboard|app_notification|browser_notification|microsoft|social-ppc|social_google|socialsouth)/i;

async function check() {
  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db('ht-vernacular');

  const bySrc = await db.collection('lms_leads_campaign_v4').aggregate([
    { $group: { _id: '$source', total: { $sum: 1 }, delivered: { $sum: { $cond: ['$success', 1, 0] } } } },
    { $sort: { delivered: -1 } }
  ], { maxTimeMS: 60000 }).toArray();

  // Filter to only legitimate sources
  const legit = bySrc.filter(r => r._id && LEGIT_PATTERN.test(r._id));
  console.log('Legitimate sources by delivered count:');
  legit.forEach(r => {
    console.log(`  ${String(r._id).padEnd(55)} total=${String(r.total).padStart(8)}  delivered=${String(r.delivered).padStart(8)}`);
  });
  
  const otherTotal = bySrc.filter(r => !r._id || !LEGIT_PATTERN.test(r._id)).reduce((a, b) => a + b.delivered, 0);
  console.log(`\nOther/spam sources delivered total: ${otherTotal}`);
  
  await client.close();
}
check().catch(console.error);
