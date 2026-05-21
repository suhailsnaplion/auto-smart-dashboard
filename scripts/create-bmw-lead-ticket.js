process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
const https = require('https');

const API_TOKEN = process.env.ATLASSIAN_API_TOKEN;
const AUTH = Buffer.from('mohd.suhail@htdigital.in:' + API_TOKEN).toString('base64');

const payload = {
  fields: {
    project: { key: 'HTAUT' },
    issuetype: { name: 'Story' },
    summary: 'BMW Lead Sharing Integration',
    priority: { name: 'Medium' },
    labels: ['lead-sharing', 'BMW', 'OEM-integration', 'cars', 'ai-agent', 'PM_agent', 'automated', 'lead-gen'],
    description: {
      type: 'doc', version: 1,
      content: [
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'Integrate lead sharing with BMW for car-type listings so that leads generated on HT Auto are automatically shared with BMW\'s system.' }]
        },
        {
          type: 'heading', attrs: { level: 2 },
          content: [{ type: 'text', text: 'User Story' }]
        },
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'As HT Auto, I want to automatically share car buyer leads with BMW so that BMW can follow up with interested customers in real time.' }]
        },
        {
          type: 'heading', attrs: { level: 2 },
          content: [{ type: 'text', text: 'Acceptance Criteria' }]
        },
        {
          type: 'bulletList',
          content: [
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Lead submitted for a BMW car listing is successfully pushed to BMW\'s lead endpoint.' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Confirmation / acknowledgement received from BMW\'s system after each lead submission.' }] }] }
          ]
        },
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'All integration details, field mappings, and API specs are documented in this ticket.' }]
        }
      ]
    }
  }
};

const body = JSON.stringify(payload);
const req = https.request({
  hostname: 'htmedia.atlassian.net',
  path: '/rest/api/3/issue',
  method: 'POST',
  headers: {
    'Authorization': 'Basic ' + AUTH,
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'Content-Length': Buffer.byteLength(body)
  }
}, res => {
  let d = '';
  res.on('data', c => d += c);
  res.on('end', () => {
    const result = JSON.parse(d);
    if (res.statusCode === 201) {
      console.log('SUCCESS:', result.key);
      console.log('URL: https://htmedia.atlassian.net/browse/' + result.key);
    } else {
      console.log('FAIL HTTP', res.statusCode, JSON.stringify(result));
    }
  });
});
req.on('error', e => console.log('ERROR:', e.message));
req.write(body);
req.end();
