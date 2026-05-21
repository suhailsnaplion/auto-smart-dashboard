const https = require('https');

const API_TOKEN = process.env.ATLASSIAN_API_TOKEN;
const AUTH = Buffer.from('mohd.suhail@htdigital.in:' + API_TOKEN).toString('base64');

function createIssue(payload) {
  return new Promise((resolve) => {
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
      let d = ''; res.on('data', c => d += c);
      res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(d) }));
    });
    req.on('error', e => resolve({ status: 0, body: { error: e.message } }));
    req.write(body);
    req.end();
  });
}

// Main story: VC Integration + Course Widget for IIMA APQFRM
const storyPayload = {
  fields: {
    project: { key: 'HTAUT' },
    issuetype: { name: 'Story' },
    summary: 'VC Integration & Course Widget — IIMA APQFRM (Advance Programme in Quantitative Finance and Risk Management)',
    priority: { name: 'High' },
    labels: ['vc-integration', 'course-widget', 'IIMA', 'APQFRM', 'PM_agent'],
    description: {
      type: 'doc', version: 1,
      content: [
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'Integrate with VC (Virtual Classroom platform) and build a course promotion/enrolment widget for the IIMA Advance Programme in Quantitative Finance and Risk Management (APQFRM) on the HT Auto platform.' }]
        },
        {
          type: 'heading', attrs: { level: 2 },
          content: [{ type: 'text', text: 'User Story' }]
        },
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'As a finance professional or risk analyst visiting HT Auto, I want to discover and enrol in the IIMA APQFRM course via an embedded widget so that I can access a premium quantitative finance programme without leaving the platform.' }]
        },
        {
          type: 'heading', attrs: { level: 2 },
          content: [{ type: 'text', text: 'Course Details' }]
        },
        {
          type: 'bulletList',
          content: [
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Programme: IIMA Advance Programme in Quantitative Finance and Risk Management (APQFRM)' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Type: Executive programme — premium professional certification' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Topics: Quantitative finance, derivatives pricing, advanced risk management strategies, financial markets, Black-Scholes model, machine learning in finance, stochastic processes, risk analytics' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Target audience: Finance professionals, risk analysts, quantitative analysts, traders, financial engineers' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Fee: INR 4,00,000 + GST' }] }] }
          ]
        },
        {
          type: 'heading', attrs: { level: 2 },
          content: [{ type: 'text', text: 'Scope of Work' }]
        },
        {
          type: 'heading', attrs: { level: 3 },
          content: [{ type: 'text', text: 'Task 1 — VC Platform Integration' }]
        },
        {
          type: 'bulletList',
          content: [
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Integrate with VC (Virtual Classroom) platform API to register and surface the IIMA APQFRM course' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Confirm VC API contract and authentication method with engineering [ACTION REQUIRED]' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Handle enrolment handoff: user click → VC enrolment flow (new tab or embedded)' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Track enrolment events for attribution back to HT Auto widget source' }] }] }
          ]
        },
        {
          type: 'heading', attrs: { level: 3 },
          content: [{ type: 'text', text: 'Task 2 — Course Widget' }]
        },
        {
          type: 'bulletList',
          content: [
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Build an embeddable course card widget for the IIMA APQFRM programme' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Widget content: course name, programme type, key topic highlights, target audience, fee (INR 4,00,000 + GST), "Enrol Now" CTA' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Widget placement: [ACTION REQUIRED — confirm page placement with PM/Design]' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Widget must be responsive: desktop and MWeb' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Design artifacts: [ACTION REQUIRED — Figma link to be added by Design team]' }] }] }
          ]
        },
        {
          type: 'heading', attrs: { level: 2 },
          content: [{ type: 'text', text: 'Acceptance Criteria' }]
        },
        {
          type: 'bulletList',
          content: [
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'VC platform integration is live and the IIMA APQFRM course is correctly surfaced via the API' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Course widget renders correctly on desktop and MWeb with all required content fields populated' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: '"Enrol Now" CTA correctly hands off to the VC enrolment flow for the APQFRM course' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Enrolment click event tracked with source attribution: source=ht_auto_widget, medium=web, course=IIMA_APQFRM' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Widget JS bundle does not degrade page Core Web Vitals (LCP/CLS/FID) — loaded with defer' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Fee displayed correctly as INR 4,00,000 + GST with accurate formatting' }] }] }
          ]
        },
        {
          type: 'heading', attrs: { level: 2 },
          content: [{ type: 'text', text: 'Dependencies & Open Actions' }]
        },
        {
          type: 'bulletList',
          content: [
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: '[ACTION REQUIRED] Confirm VC platform API contract, auth method, and course ID for APQFRM' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: '[ACTION REQUIRED] Confirm widget placement page(s) with PM and Design' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: '[ACTION REQUIRED] Design to provide Figma mockup for course widget' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: '[ACTION REQUIRED] Confirm whether enrolment flow opens in new tab or embedded iframe' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: '[ACTION REQUIRED] Legal/Finance to confirm fee display and GST treatment on widget' }] }] }
          ]
        },
        {
          type: 'heading', attrs: { level: 2 },
          content: [{ type: 'text', text: 'NFRs' }]
        },
        {
          type: 'bulletList',
          content: [
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Performance: Widget loads with defer; does not block page render; bundle ≤50KB gzipped' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Compatibility: Renders on Chrome, Safari, Firefox, Edge; desktop and MWeb' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Analytics: Enrolment CTA clicks tracked with full UTM attribution' }] }] }
          ]
        }
      ]
    }
  }
};

async function run() {
  console.log('Creating HTAUT ticket — IIMA APQFRM VC Integration + Widget...');
  const r = await createIssue(storyPayload);
  if (r.status === 201) {
    const key = r.body.key;
    console.log('✅ Created: ' + key);
    console.log('   URL: https://htmedia.atlassian.net/browse/' + key);
    console.log(JSON.stringify({ ok: true, key, url: 'https://htmedia.atlassian.net/browse/' + key }));
  } else {
    console.log('❌ Failed — HTTP ' + r.status);
    console.log(JSON.stringify({ ok: false, status: r.status, errors: r.body.errors, messages: r.body.errorMessages }));
  }
}

run();
