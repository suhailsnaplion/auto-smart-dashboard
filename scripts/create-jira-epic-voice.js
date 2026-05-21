const https = require('https');

const API_TOKEN = process.env.ATLASSIAN_API_TOKEN;
const AUTH = Buffer.from('mohd.suhail@htdigital.in:' + API_TOKEN).toString('base64');
const CONFLUENCE_URL = 'https://htmedia.atlassian.net/wiki/spaces/AF/pages/1647476737/PRD+Voice+AI+Companion+Expert+HT+Auto+v1.0';

function post(path, payload, cb) {
  const body = JSON.stringify(payload);
  const options = {
    hostname: 'htmedia.atlassian.net',
    path,
    method: 'POST',
    headers: {
      'Authorization': 'Basic ' + AUTH,
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Content-Length': Buffer.byteLength(body)
    }
  };
  const req = https.request(options, res => {
    let d = ''; res.on('data', c => d += c);
    res.on('end', () => cb(res.statusCode, JSON.parse(d)));
  });
  req.on('error', e => cb(0, { error: e.message }));
  req.write(body);
  req.end();
}

function put(path, payload, cb) {
  const body = JSON.stringify(payload);
  const options = {
    hostname: 'htmedia.atlassian.net',
    path,
    method: 'PUT',
    headers: {
      'Authorization': 'Basic ' + AUTH,
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Content-Length': Buffer.byteLength(body)
    }
  };
  const req = https.request(options, res => {
    let d = ''; res.on('data', c => d += c);
    res.on('end', () => cb(res.statusCode, JSON.parse(d)));
  });
  req.on('error', e => cb(0, { error: e.message }));
  req.write(body);
  req.end();
}

// Step 1 — Create the Epic
const epicPayload = {
  fields: {
    project: { key: 'HTAUT' },
    issuetype: { name: 'Epic' },
    summary: 'Voice AI Companion \u2014 Expert voice assistant for auto.hindustantimes.com',
    description: {
      type: 'doc',
      version: 1,
      content: [
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Product Vision' }] },
        { type: 'paragraph', content: [{ type: 'text', text: 'Make HT Auto the first Indian automotive media destination where users can speak to an AI expert and get instant, trusted answers about any car or bike \u2014 with the page navigating itself to show exactly what the user is asking about, while the AI captures their purchase intent as a qualified lead.' }] },
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Problem Statement' }] },
        { type: 'paragraph', content: [{ type: 'text', text: 'HT Auto users researching a vehicle purchase are forced to navigate multiple pages, scan long articles, and piece together answers across disconnected content. This friction causes a 40% bounce rate and 100-second average session duration. Voice AI Expert solves this with a zero-typing, conversational interface.' }] },
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Success Metrics' }] },
        { type: 'bulletList', content: [
          { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Average Session Duration: 100s \u2192 \u2265180s (+80%)' }] }] },
          { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Bounce Rate: 40% \u2192 \u226430%' }] }] },
          { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Primary CTA CTR: 1.5% \u2192 \u22653.0%' }] }] },
          { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Voice-captured leads: \u2265500/month (3 months post-launch)' }] }] }
        ]},
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'PRD Reference' }] },
        { type: 'paragraph', content: [{ type: 'text', text: CONFLUENCE_URL }] },
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Key Functional Requirements (Must Have)' }] },
        { type: 'bulletList', content: [
          { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'FR1: Persistent floating widget on all HT Auto pages (web + mweb); call persists across SPA navigation and hard refresh (POC)' }] }] },
          { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'FR2: Human-like Expert persona via SarvamAI TTS + configurable script library; barge-in within 500ms' }] }] },
          { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'FR3: RAG pipeline \u2014 structured (prices/specs) + unstructured (articles/reviews) + LLM fallback with disclaimer' }] }] },
          { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'FR4: Intent classification (11 intents) \u2014 single + multi-intent + long-tail; \u2264500ms classification' }] }] },
          { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'FR5: Lead capture (name/phone/city/model); source=voice_companion; CPL pipeline integration' }] }] },
          { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'FR6: Auto-navigation via URL mapping; bottom sheet fallback; Dynamic Specs Card overlay' }] }] },
          { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'FR7: Intent template library (8 intents); \u22642s template latency; configurable without deploy' }] }] },
          { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'FR8: In-call multi-turn context + device localStorage for returning-user greeting' }] }] },
          { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'FR9: WhatsApp integration for price/specs/offers delivery' }] }] },
          { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'FR11: Legal consent notice in modal footer (Legal sign-off required)' }] }] },
          { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'FR13: 28-field call analytics schema; transcript only (no audio); drop-off tracking' }] }] }
        ]},
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Platforms & Sites' }] },
        { type: 'paragraph', content: [{ type: 'text', text: 'Web (Desktop + MWeb) | HT Auto only' }] },
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Design Status' }] },
        { type: 'paragraph', content: [{ type: 'text', text: '[TBD \u2014 Awaiting Design] Widget states, Voice modal, Bottom sheet, Dynamic Specs Card' }] }
      ]
    },
    priority: { name: 'High' },
    labels: ['ai-generated', 'copilot-authored', 'pm-agent', 'prd-generated']
  }
};

console.log('Step 9 \u2014 Creating Jira Epic on HTAUT board...');

post('/rest/api/3/issue', epicPayload, (status, r) => {
  if (status === 201) {
    const epicKey = r.key;
    const epicUrl = 'https://htmedia.atlassian.net/browse/' + epicKey;
    console.log('\u2705 Epic created: ' + epicKey);
    console.log('   URL: ' + epicUrl);

    // Step 9e — Link Confluence PRD as remote link on the Epic
    const remoteLink = {
      globalId: 'confluence-prd-voice-ai-v1',
      object: {
        url: CONFLUENCE_URL,
        title: 'PRD \u2013 Voice AI Companion (Expert) \u2013 HT Auto \u2013 v1.0',
        icon: { url16x16: 'https://htmedia.atlassian.net/favicon.ico', title: 'Confluence' }
      }
    };

    post('/rest/api/3/issue/' + epicKey + '/remotelink', remoteLink, (ls, lr) => {
      if (ls === 200 || ls === 201) {
        console.log('\u{1F517} Confluence PRD linked to ' + epicKey);
      } else {
        console.log('\u26A0\uFE0F  Remote link failed (HTTP ' + ls + '): ' + JSON.stringify(lr).slice(0, 200));
      }
      console.log(JSON.stringify({ ok: true, epicKey, epicUrl, confluenceLinked: (ls === 200 || ls === 201) }));
    });
  } else {
    console.log('\u274C Epic creation failed \u2014 HTTP ' + status);
    console.log(JSON.stringify({ ok: false, status, errors: r.errors, message: r.errorMessages }));
  }
});
