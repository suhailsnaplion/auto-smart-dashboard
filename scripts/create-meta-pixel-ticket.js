process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
const https = require('https');

const API_TOKEN = process.env.ATLASSIAN_API_TOKEN;
const AUTH = Buffer.from('mohd.suhail@htdigital.in:' + API_TOKEN).toString('base64');

const payload = {
  fields: {
    project: { key: 'HTAUT' },
    issuetype: { name: 'Task' },
    summary: 'Add Meta Pixel on HT Auto landing page',
    priority: { name: 'Medium' },
    labels: ['meta-pixel', 'analytics', 'tracking', 'ht-auto', 'ai-generated', 'copilot-authored', 'pm-agent', 'PM_agent'],
    description: {
      type: 'doc',
      version: 1,
      content: [
        {
          type: 'heading', attrs: { level: 2 },
          content: [{ type: 'text', text: 'Background' }]
        },
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'We need to implement Meta Pixel (formerly Facebook Pixel) on the HT Auto landing page to enable conversion tracking, retargeting audiences, and measuring the effectiveness of Meta ad campaigns.' }]
        },
        {
          type: 'heading', attrs: { level: 2 },
          content: [{ type: 'text', text: 'Requirements' }]
        },
        {
          type: 'bulletList',
          content: [
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Add Meta Pixel base code to the HT Auto landing page (auto.hindustantimes.com).' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Fire PageView event on page load.' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Fire Lead event when a user submits a lead form.' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Ensure pixel fires on both Desktop and MWeb.' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Pixel ID to be provided by the Marketing/Performance team before development begins.' }] }] }
          ]
        },
        {
          type: 'heading', attrs: { level: 2 },
          content: [{ type: 'text', text: 'Acceptance Criteria' }]
        },
        {
          type: 'bulletList',
          content: [
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Meta Pixel base code is present in the <head> of the HT Auto landing page.' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'PageView event fires on every page load — verified via Meta Pixel Helper Chrome extension.' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Lead event fires when a lead form is submitted successfully.' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'No duplicate pixel fires on a single page load.' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Pixel verified and active in Meta Events Manager.' }] }] }
          ]
        },
        {
          type: 'heading', attrs: { level: 2 },
          content: [{ type: 'text', text: 'Dependencies' }]
        },
        {
          type: 'bulletList',
          content: [
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Meta Pixel ID to be shared by Marketing/Performance team before development begins.' }] }] }
          ]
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
      console.log('SUCCESS — Ticket created:', result.key);
      console.log('URL: https://htmedia.atlassian.net/browse/' + result.key);
    } else {
      console.log('FAILED — HTTP Status:', res.statusCode);
      console.log(JSON.stringify(result, null, 2));
    }
  });
});
req.on('error', e => console.error('Error:', e.message));
req.write(body);
req.end();
