const https = require('https');
const auth = Buffer.from('mohd.suhail@htdigital.in:' + process.env.ATLASSIAN_API_TOKEN).toString('base64');

const keywords = ['voice', 'AI companion', 'RAG', 'chatbot', 'lead capture', 'call analytics', 'intent', 'deep link', 'navigation', 'LLM', 'data pipeline', 'bottom sheet', 'WebRTC'];

function searchJira(keyword) {
  return new Promise((resolve) => {
    const jql = encodeURIComponent('project = HTAUT AND text ~ "' + keyword + '" AND updated >= -365d ORDER BY updated DESC');
    const options = {
      hostname: 'htmedia.atlassian.net',
      path: '/rest/api/3/search?jql=' + jql + '&maxResults=5&fields=summary,issuetype,status,priority',
      method: 'GET',
      headers: { 'Authorization': 'Basic ' + auth, 'Accept': 'application/json' },
      rejectUnauthorized: false
    };
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve({ keyword, issues: json.issues || [], total: json.total || 0 });
        } catch(e) { resolve({ keyword, issues: [], total: 0 }); }
      });
    });
    req.on('error', () => resolve({ keyword, issues: [], total: 0 }));
    req.end();
  });
}

async function main() {
  const results = [];
  const seen = new Set();
  for (const kw of keywords) {
    const r = await searchJira(kw);
    for (const issue of r.issues) {
      if (!seen.has(issue.key)) {
        seen.add(issue.key);
        results.push({
          key: issue.key,
          type: issue.fields.issuetype.name,
          status: issue.fields.status.name,
          priority: issue.fields.priority ? issue.fields.priority.name : 'None',
          summary: issue.fields.summary,
          keyword: kw
        });
      }
    }
    process.stderr.write('Searched: "' + kw + '" → ' + r.issues.length + ' hits\n');
  }
  console.log(JSON.stringify(results, null, 2));
}

main();
