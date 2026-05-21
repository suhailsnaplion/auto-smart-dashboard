const https = require('https');
const auth = Buffer.from('mohd.suhail@htdigital.in:' + process.env.ATLASSIAN_API_TOKEN).toString('base64');

const keywords = ['voice AI', 'RAG', 'chatbot', 'lead capture', 'call analytics', 'intent', 'navigation', 'LLM', 'data pipeline', 'bottom sheet', 'conversational'];

function searchConfluence(keyword) {
  return new Promise((resolve) => {
    const cql = encodeURIComponent('text ~ "' + keyword + '" AND space.type = "global" ORDER BY lastModified DESC');
    const options = {
      hostname: 'htmedia.atlassian.net',
      path: '/wiki/rest/api/content/search?cql=' + cql + '&limit=5&expand=space',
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
          resolve({ keyword, results: json.results || [] });
        } catch(e) { resolve({ keyword, results: [] }); }
      });
    });
    req.on('error', () => resolve({ keyword, results: [] }));
    req.end();
  });
}

async function main() {
  const pages = [];
  const seen = new Set();
  for (const kw of keywords) {
    const r = await searchConfluence(kw);
    for (const page of r.results) {
      if (!seen.has(page.id)) {
        seen.add(page.id);
        pages.push({
          id: page.id,
          title: page.title,
          space: page.space ? page.space.key : 'Unknown',
          url: 'https://htmedia.atlassian.net/wiki' + (page._links ? page._links.webui : ''),
          keyword: kw
        });
      }
    }
    process.stderr.write('Searched Confluence: "' + kw + '" → ' + r.results.length + ' hits\n');
  }
  console.log(JSON.stringify(pages, null, 2));
}

main();
