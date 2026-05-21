process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
const https = require('https');

const API_TOKEN = process.env.ATLASSIAN_API_TOKEN;
const AUTH = Buffer.from('mohd.suhail@htdigital.in:' + API_TOKEN).toString('base64');

const payload = {
  fields: {
    project: { key: 'HTAUT' },
    issuetype: { name: 'Task' },
    summary: 'VC Now — Course Widget + Lead Form on HT Core Sites',
    priority: { name: 'High' },
    labels: ['vc-now', 'course-widget', 'lead-form', 'client', 'ht-core', 'ai-generated', 'copilot-authored', 'pm-agent', 'PM_agent'],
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
          content: [{ type: 'text', text: 'VC Now is a client integration requiring a course discovery widget and lead capture form to be implemented on HT core sites. The widget will surface VC Now course offerings and allow users to express interest via a lead form.' }]
        },
        {
          type: 'heading', attrs: { level: 2 },
          content: [{ type: 'text', text: 'Scope' }]
        },
        {
          type: 'bulletList',
          content: [
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Platform: HT Core Sites (Desktop + MWeb)' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Client: VC Now' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Components: Course Widget + Lead Form' }] }] }
          ]
        },
        {
          type: 'heading', attrs: { level: 2 },
          content: [{ type: 'text', text: 'Course Widget Requirements' }]
        },
        {
          type: 'paragraph',
          content: [{ type: 'text', text: '[ACTION REQUIRED — Add course widget display requirements: course name, fees, duration, CTA, etc.]' }]
        },
        {
          type: 'heading', attrs: { level: 2 },
          content: [{ type: 'text', text: 'Lead Form Requirements' }]
        },
        {
          type: 'paragraph',
          content: [{ type: 'text', text: '[ACTION REQUIRED — Add lead form fields: name, phone, email, course interest, etc.]' }]
        },
        {
          type: 'heading', attrs: { level: 2 },
          content: [{ type: 'text', text: 'Acceptance Criteria' }]
        },
        {
          type: 'bulletList',
          content: [
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Course widget renders correctly on Desktop and MWeb on HT core sites.' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Lead form is accessible via CTA on the widget.' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Lead form submission successfully delivers lead data to VC Now.' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Form includes validation for required fields.' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Lead events tracked in analytics on form submission.' }] }] }
          ]
        },
        {
          type: 'heading', attrs: { level: 2 },
          content: [{ type: 'text', text: 'Dependencies' }]
        },
        {
          type: 'bulletList',
          content: [
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: '[ACTION REQUIRED — Add: API/feed details from VC Now for course data]' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: '[ACTION REQUIRED — Add: Lead delivery endpoint/webhook from VC Now]' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: '[ACTION REQUIRED — Add: Design mockups/wireframes]' }] }] }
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
