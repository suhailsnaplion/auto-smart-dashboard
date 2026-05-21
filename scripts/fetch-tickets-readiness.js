const https = require('https');

const API_TOKEN = process.env.ATLASSIAN_API_TOKEN;
const AUTH = Buffer.from('mohd.suhail@htdigital.in:' + API_TOKEN).toString('base64');

const TICKETS = [
  'HTAUT-10644','HTAUT-10645','HTAUT-10646','HTAUT-10647','HTAUT-10648',
  'HTAUT-10649','HTAUT-10650','HTAUT-10651','HTAUT-10652','HTAUT-10653',
  'HTAUT-10654','HTAUT-10655','HTAUT-10656','HTAUT-10657','HTAUT-10658',
  'HTAUT-10659','HTAUT-10660','HTAUT-10661','HTAUT-10662'
];

function get(path) {
  return new Promise((resolve) => {
    https.get({
      hostname: 'htmedia.atlassian.net',
      path,
      headers: { 'Authorization': 'Basic ' + AUTH, 'Accept': 'application/json' }
    }, res => {
      let d = ''; res.on('data', c => d += c);
      res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(d) }));
    }).on('error', e => resolve({ status: 0, body: { error: e.message } }));
  });
}

function extractText(adfNode) {
  if (!adfNode) return '';
  if (typeof adfNode === 'string') return adfNode;
  if (adfNode.type === 'text') return adfNode.text || '';
  if (adfNode.content) return adfNode.content.map(extractText).join(' ');
  return '';
}

async function fetchAll() {
  const results = [];
  for (const key of TICKETS) {
    const r = await get(`/rest/api/3/issue/${key}?fields=summary,description,priority,issuetype,labels,parent,status,assignee,comment,issuelinks,customfield_10014`);
    if (r.status === 200) {
      const f = r.body.fields;
      const descText = extractText(f.description);
      results.push({
        key,
        summary: f.summary || '',
        descText,
        descRaw: f.description,
        priority: f.priority ? f.priority.name : null,
        issueType: f.issuetype ? f.issuetype.name : null,
        labels: f.labels || [],
        parentKey: f.parent ? f.parent.key : (f.customfield_10014 || null),
        assignee: f.assignee ? f.assignee.displayName : null,
        status: f.status ? f.status.name : null,
        commentCount: f.comment ? f.comment.total : 0,
        issueLinks: f.issuelinks || []
      });
    } else {
      results.push({ key, error: r.status });
    }
    await new Promise(res => setTimeout(res, 200));
  }
  console.log(JSON.stringify(results, null, 2));
}

fetchAll();
