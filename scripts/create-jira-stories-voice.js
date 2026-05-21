const https = require('https');

const API_TOKEN = process.env.ATLASSIAN_API_TOKEN;
const AUTH = Buffer.from('mohd.suhail@htdigital.in:' + API_TOKEN).toString('base64');
const EPIC_KEY = 'HTAUT-10643';
const LABELS = ['ai-generated', 'copilot-authored', 'pm-agent', 'PM_agent', 'prd-generated', 'voice-ai-companion'];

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

function adfDoc(paragraphs) {
  return {
    type: 'doc', version: 1,
    content: paragraphs.map(p => {
      if (p.type === 'heading') return { type: 'heading', attrs: { level: p.level }, content: [{ type: 'text', text: p.text }] };
      if (p.type === 'bullet') return { type: 'bulletList', content: p.items.map(item => ({ type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: item }] }] })) };
      return { type: 'paragraph', content: [{ type: 'text', text: p.text }] };
    })
  };
}

// All 19 stories for Voice AI Companion Phase 1
const stories = [
  {
    summary: '[Voice AI] S1 — "Talk to Expert" floating widget — browser implementation',
    priority: 'High',
    fr: 'FR1.1',
    description: adfDoc([
      { type: 'paragraph', text: 'Implement the persistent floating "Talk to Expert" widget visible on every page of auto.hindustantimes.com (desktop + MWeb). Widget opens the voice modal on click; toggles mute if a call is active.' },
      { type: 'heading', level: 3, text: 'Acceptance Criteria' },
      { type: 'bullet', items: [
        'Widget renders and is interactive within 2 seconds of any HT Auto page load',
        'Widget is visible on all page types: home, article, category, PDP, price page, comparison, dealer page',
        'Widget does not overlap primary navigation, hero CTAs, or ad slots on any page type',
        'Clicking opens voice modal; clicking again during active call toggles mute',
        'Widget JS bundle loaded with defer; total size ≤100KB gzipped (Ref: HTAUT-9776)'
      ]}
    ])
  },
  {
    summary: '[Voice AI] S2 — Call persistence across SPA navigation + hard refresh POC',
    priority: 'High',
    fr: 'FR1.2',
    description: adfDoc([
      { type: 'paragraph', text: 'Ensure the voice call is not interrupted during HT Auto page navigation — both SPA client-side route changes and full page reloads (POC via sessionStorage).' },
      { type: 'heading', level: 3, text: 'Acceptance Criteria' },
      { type: 'bullet', items: [
        'SPA navigation: widget mounted at global layout; survives all client-side route changes; call audio continues uninterrupted',
        'Hard refresh POC: active call state (call_id, session_id, context) saved to sessionStorage before reload fires',
        'On new page load: system detects saved state, re-initialises STT + TTS pipeline, shows "Reconnecting..." in modal',
        'Hard refresh resume target: ≤3 seconds',
        'Call state never lost during normal same-domain HT Auto navigations triggered by intent routing (FR6.1)'
      ]}
    ])
  },
  {
    summary: '[Voice AI] S3 — Expert persona prompt engineering + conversation script library',
    priority: 'High',
    fr: 'FR2.1, FR2.2',
    description: adfDoc([
      { type: 'paragraph', text: 'Engineer the LLM system prompt for the "Expert" persona with warm, Indian auto expert tone. Build and integrate the configurable human-like conversation script library for greeting, barge-in, lead capture, WhatsApp confirm, closing, and fallback.' },
      { type: 'heading', level: 3, text: 'Acceptance Criteria' },
      { type: 'bullet', items: [
        'LLM system prompt produces Expert persona: confident, helpful, conversational Indian English',
        'AI never reads raw structured data verbatim; always paraphrases naturally',
        'AI uses captured user name in responses throughout the call',
        'Script library covers: greeting, barge-in ack, lead capture ask, WhatsApp confirm, call closing, fallback',
        'Scripts are stored in configurable templates — updatable without code deploy',
        'Barge-in acknowledgement fires within 500ms of detecting user speech during TTS playback',
        'Tone quality: 50 sample queries rated ≥4/5 avg by 3 internal reviewers before beta'
      ]}
    ])
  },
  {
    summary: '[Voice AI] S4 — RAG pipeline — structured data indexing (prices, specs, variants, dealers)',
    priority: 'High',
    fr: 'FR3.1, FR3.2 (structured)',
    description: adfDoc([
      { type: 'paragraph', text: 'Build and integrate the structured RAG corpus: vehicle on-road prices by city, variant-level specs, EMI calculator outputs, current offers, test drive availability, dealer locations for all models in HT Auto catalogue.' },
      { type: 'heading', level: 3, text: 'Acceptance Criteria' },
      { type: 'bullet', items: [
        'Structured DB covers: on-road prices by city, variant specs, EMI, current offers, dealer info for top 200 vehicle models at Phase 0',
        'RAG retrieval confidence threshold enforced; below-threshold responses fall back to LLM (FR3.3)',
        'LLM instructed to cite only retrieved content — never generate price/spec/dealer data from training data alone',
        'Scheduled indexing cadence defined and automated [ACTION REQUIRED: Engineering to confirm cadence]',
        'End-to-end latency (utterance end → TTS audio starts): ≤3 seconds P95'
      ]}
    ])
  },
  {
    summary: '[Voice AI] S5 — RAG pipeline — unstructured data vector indexing (articles, reviews)',
    priority: 'High',
    fr: 'FR3.2 (unstructured)',
    description: adfDoc([
      { type: 'paragraph', text: 'Build and integrate the unstructured RAG corpus: HT Auto editorial articles, model reviews, comparisons, launch announcements, EV guides — indexed as chunked text in vector store.' },
      { type: 'heading', level: 3, text: 'Acceptance Criteria' },
      { type: 'bullet', items: [
        'Unstructured corpus: all HT Auto articles published in last 12 months indexed at Phase 0',
        'Content chunked and embedded into vector store; chunks ranked by relevance score',
        'Structured + unstructured corpora queried in parallel; retrieved chunks merged and ranked before LLM generation',
        'Vector store refresh scheduled in sync with structured DB indexing'
      ]}
    ])
  },
  {
    summary: '[Voice AI] S6 — LLM fallback with RAG disclaimer for low-confidence queries',
    priority: 'High',
    fr: 'FR3.3',
    description: adfDoc([
      { type: 'paragraph', text: 'Implement LLM fallback when RAG retrieval confidence is below threshold. Include disclaimer in bottom sheet transcript.' },
      { type: 'heading', level: 3, text: 'Acceptance Criteria' },
      { type: 'bullet', items: [
        'LLM fallback triggered when: no retrieved chunks meet similarity threshold, OR intent is multi-intent/long-tail',
        'Fallback response accompanied by disclaimer in bottom sheet: "This answer is based on general knowledge, not live HT Auto data."',
        'LLM fallback never fabricates specific prices, dealer names, or offer amounts',
        'Fallback event logged: rag_fallback = true per call record'
      ]}
    ])
  },
  {
    summary: '[Voice AI] S7 — Intent classification engine — 11 intent categories + entity extraction',
    priority: 'High',
    fr: 'FR4.1',
    description: adfDoc([
      { type: 'paragraph', text: 'Build the intent classification and vehicle entity extraction layer. Classifies every utterance into one of 11 supported intents and extracts the vehicle model entity.' },
      { type: 'heading', level: 3, text: 'Acceptance Criteria' },
      { type: 'bullet', items: [
        'Supported intents: price_check, specs_query, comparison, review_query, dealer_search, test_drive_request, emi_query, offers_query, ev_range_query, launch_news, recommendation_query',
        'Classification completes within 500ms of STT final transcript for single-intent queries',
        'Classified intent + entity triggers: URL mapping lookup, intent template selection (FR7.1), navigation event (FR6.1)',
        'Classification accuracy: ≥90% on benchmark set of 100 labelled HT Auto queries (validated in Phase 0)'
      ]}
    ])
  },
  {
    summary: '[Voice AI] S8 — Multi-intent and long-tail query handling with LLM fallback',
    priority: 'High',
    fr: 'FR4.2, FR4.3',
    description: adfDoc([
      { type: 'paragraph', text: 'Handle queries with two or more simultaneous intents (multi-intent) and niche queries with no intent template match (long-tail) via LLM fallback with bottom sheet display.' },
      { type: 'heading', level: 3, text: 'Acceptance Criteria' },
      { type: 'bullet', items: [
        'Multi-intent: detected when ≥2 intent signals in single utterance; AI addresses all in one synthesised response; navigation fires for primary intent only',
        'Long-tail: triggered when classifier confidence < threshold OR no URL mapping exists for intent + entity pair',
        'Both: response displayed in bottom sheet (FR6.2)',
        'Events logged: multi_intent = true + intent_count; long_tail = true per applicable turn'
      ]}
    ])
  },
  {
    summary: '[Voice AI] S9 — Lead capture — conversational name/phone/city/model + CPL pipeline integration',
    priority: 'High',
    fr: 'FR5.1, FR5.2',
    description: adfDoc([
      { type: 'paragraph', text: 'Implement conversational in-call lead capture for name, phone, city, and vehicle model. Write valid leads to HT Auto lead DB and CPL pipeline with full attribution metadata.' },
      { type: 'heading', level: 3, text: 'Acceptance Criteria' },
      { type: 'bullet', items: [
        'Lead capture triggered on intents: price_check, dealer_search, test_drive_request, emi_query, offers_query for a specific model',
        'NLP extracts: name (string), phone (10-digit), city (known Indian city), model (vehicle discussed)',
        'Phone validation: 10 numeric digits; AI re-prompts once if invalid',
        'AI confirms before storing: "Confirming — you\'re [Name], reachable at [number], in [City], for the [Model]. Is that right?"',
        'Lead capture occurs at most once per call session',
        'Lead schema compatible with Auto Lead Form SDK (Ref: HTAUT-8860)',
        'Attribution fields on every lead: lead_source=voice_companion, lead_medium=web, lead_intent, lead_model, call_id, page_url, captured_at',
        'Leads piped into CPL pipeline (Ref: HTAUT-10181)'
      ]}
    ])
  },
  {
    summary: '[Voice AI] S10 — Auto-navigation via URL mapping + bottom sheet fallback',
    priority: 'High',
    fr: 'FR6.1, FR6.2',
    description: adfDoc([
      { type: 'paragraph', text: 'Navigate the browser to the relevant HT Auto page (via URL mapping lookup) while the call continues. Fall back to bottom sheet overlay when no URL mapping exists.' },
      { type: 'heading', level: 3, text: 'Acceptance Criteria' },
      { type: 'bullet', items: [
        'Navigation fires within 1 second of intent + entity classification — in parallel with TTS playback',
        'URL mapping lookup: intent + entity → HT Auto URL (Ref: HTAUT-10339) [ACTION REQUIRED: confirm API with engineering]',
        'SPA navigation uses client-side push state; call widget persists without interruption',
        'Hard refresh cases handled per FR1.2 POC behaviour',
        'Navigation fires at most once per utterance',
        'Bottom sheet: slides up within 500ms of TTS audio starting when no URL mapping exists',
        'Bottom sheet content: transcript (scrollable), vehicle model (if any), 2–3 HT Auto page links, Share on WhatsApp CTA',
        'Desktop variant: right-side drawer',
        'Events logged: navigation_triggered, from_url, to_url, intent, entity'
      ]}
    ])
  },
  {
    summary: '[Voice AI] S11 — Dynamic Specs Card overlay on specs page during TTS',
    priority: 'High',
    fr: 'FR6.3',
    description: adfDoc([
      { type: 'paragraph', text: 'When the AI responds about a vehicle\'s specs, display a Dynamic Specs Card overlay on the specs page simultaneously with TTS audio.' },
      { type: 'heading', level: 3, text: 'Acceptance Criteria' },
      { type: 'bullet', items: [
        'Triggered on specs_query intent with a vehicle entity identified',
        'System navigates to model\'s specs page; Specs Card overlay appears on that page',
        'Card contains: LLM-extracted key specs (Engine, Power, Torque, Mileage, Boot Space, Price range) in plain readable language',
        'Specs Card appears within 1 second of TTS audio starting',
        'Visually distinct from page\'s standard spec table — highlights only what the AI is talking about',
        'Auto-dismisses when call moves to next topic; also dismissible via close tap/swipe',
        'Does not block voice widget or primary page CTAs'
      ]}
    ])
  },
  {
    summary: '[Voice AI] S12 — Intent template library (8 intents, configurable, ≤2s latency)',
    priority: 'High',
    fr: 'FR7.1',
    description: adfDoc([
      { type: 'paragraph', text: 'Build the pre-defined intent template library for common intents. Templates are structured scaffolds with RAG-filled slots — reducing LLM generation latency to ≤2 seconds and ensuring response consistency.' },
      { type: 'heading', level: 3, text: 'Acceptance Criteria' },
      { type: 'bullet', items: [
        'Templates defined for: price_check, specs_query, comparison, emi_query, offers_query, dealer_search, test_drive_request, ev_range_query',
        'Each template is a structured scaffold with RAG-filled slots; LLM fills slots rather than generating free-form',
        'Template-based latency: ≤2 seconds end-to-end (vs. ≤3 seconds for LLM fallback)',
        'Templates stored in configurable file/DB — updatable without code deploy [ACTION REQUIRED: template management interface]',
        'Template coverage: ≥80% of top 100 query patterns at Phase 0 (validated against HT Auto search logs)',
        'Events logged per response: template_used = true/false, template_id'
      ]}
    ])
  },
  {
    summary: '[Voice AI] S13 — In-call multi-turn context + device localStorage user context',
    priority: 'Medium',
    fr: 'FR8.1, FR8.2',
    description: adfDoc([
      { type: 'paragraph', text: 'Maintain full product-level in-call conversational context across all turns. Persist user name (and last model) in localStorage for personalised returning-user greetings.' },
      { type: 'heading', level: 3, text: 'Acceptance Criteria' },
      { type: 'bullet', items: [
        'AI correctly resolves pronouns and back-references across turns in a single call session',
        'Context covers complete current call session with no turn limit; stored server-side during call; discarded at call end',
        'Call context fully cleared at call end — no cross-session carry-over for product context',
        'On first lead capture: user name saved to localStorage (HT Auto domain)',
        'On subsequent call from same device+browser: AI greets by name — "Welcome back, [Name]!"',
        'localStorage stores: user_name, last_call_date, last_model_discussed (no expiry)',
        'Phone number and city never written to device storage — PII constraint'
      ]}
    ])
  },
  {
    summary: '[Voice AI] S14 — WhatsApp integration trigger for price/specs/offers delivery',
    priority: 'High',
    fr: 'FR9.1',
    description: adfDoc([
      { type: 'paragraph', text: 'Trigger the existing HT Auto WhatsApp integration to send vehicle information when triggered by intent classification or explicit user request during a call.' },
      { type: 'heading', level: 3, text: 'Acceptance Criteria' },
      { type: 'bullet', items: [
        'WhatsApp send triggered on: price_check, offers_query, specs_query intents OR user says "send to WhatsApp" / "WhatsApp pe bhejo"',
        'AI asks for phone number or reuses lead-captured number with confirmation',
        'WhatsApp message payload: vehicle name, relevant data (price/specs/offers), HT Auto page link',
        'Calls existing HT Auto WhatsApp integration API — no new WhatsApp channel built [ACTION REQUIRED: confirm API contract with engineering]',
        'Event logged: whatsapp_triggered = true, content_type (price/specs/offers/user_requested)'
      ]}
    ])
  },
  {
    summary: '[Voice AI] S15 — Virtual Showroom CTA in voice modal',
    priority: 'Medium',
    fr: 'FR10.1',
    description: adfDoc([
      { type: 'paragraph', text: 'Surface a "View in Virtual Showroom" CTA in the voice modal whenever a specific vehicle model is identified in the active conversation.' },
      { type: 'heading', level: 3, text: 'Acceptance Criteria' },
      { type: 'bullet', items: [
        'CTA appears in voice modal when a specific model is identified in current utterance or active context',
        'CTA label: "View [Model] in Virtual Showroom"',
        'Clicking opens VS for that model in the same tab; call continues per FR1.2 POC behaviour',
        'CTA not shown if VS is not available for the identified model [ACTION REQUIRED: confirm VS URL pattern with engineering]',
        'CTA is secondary visual weight — does not compete with primary voice interaction area',
        'Event logged: virtual_showroom_cta_clicked = true, model'
      ]}
    ])
  },
  {
    summary: '[Voice AI] S16 — Legal consent notice in voice modal footer',
    priority: 'High',
    fr: 'FR11.1',
    description: adfDoc([
      { type: 'paragraph', text: 'Display a legal consent notice as static text in the voice modal footer before the user starts speaking. Consent is implicit on first speech input.' },
      { type: 'heading', level: 3, text: 'Acceptance Criteria' },
      { type: 'bullet', items: [
        'Consent notice displayed in modal footer — visible before user starts speaking',
        'Consent text is NOT read aloud — text-only display',
        'Consent text configurable — editable without code deploy',
        'Consent text subject to Legal team approval before Phase 1 launch [ACTION REQUIRED: Legal sign-off]',
        'Implicit consent on first speech input — Legal to confirm acceptability'
      ]}
    ])
  },
  {
    summary: '[Voice AI] S17 — Call analytics pipeline — 28-field schema + drop-off tracking',
    priority: 'High',
    fr: 'FR13.1, FR13.2',
    description: adfDoc([
      { type: 'paragraph', text: 'Build the HT-owned call analytics data pipeline. Every call session generates a 28-field structured record. No audio stored — transcript + metadata only. Drop-off tracking (<30 seconds) included.' },
      { type: 'heading', level: 3, text: 'Acceptance Criteria' },
      { type: 'bullet', items: [
        '28 fields captured per call: call_id, user_id, session_id, device_user_name, timestamps, duration_seconds, is_drop_off, drop_off_turn, transcript (JSON array), intent_sequence, models_discussed, navigation_events, bottom_sheet_triggered, dynamic_specs_card_triggered, lead_captured, lead_data, whatsapp_triggered, template_used_count, rag_fallback_count, multi_intent_count, long_tail_count, interruption_count, virtual_showroom_cta_clicked, call_end_reason, device_type, browser, page_url_at_start',
        'All fields written at call end; call record written within 5 seconds of call_ended_at',
        'No audio file stored — transcript + metadata only',
        'Drop-off: is_drop_off = true when duration_seconds < 30; drop_off_turn recorded',
        'Data pipeline fully HT-owned (Ref: EL Data Platform)',
        'Drop-off sessions filterable in analytics dashboard; drop-off rate reported weekly'
      ]}
    ])
  },
  {
    summary: '[Voice AI] S18 — Analytics events instrumentation (12 events)',
    priority: 'High',
    fr: 'NFR4.2.4',
    description: adfDoc([
      { type: 'paragraph', text: 'Instrument all 12 analytics events defined in NFR4.2.4 of the PRD across the voice AI frontend and backend.' },
      { type: 'heading', level: 3, text: 'Events to instrument' },
      { type: 'bullet', items: [
        'voice_widget_opened — page_url, device_type',
        'voice_call_started — call_id, returning_user',
        'voice_utterance_sent — call_id, turn_number, intent, entity, template_used, rag_fallback',
        'voice_navigation_triggered — call_id, from_url, to_url, intent, entity',
        'voice_bottom_sheet_shown — call_id, trigger_reason',
        'voice_specs_card_shown — call_id, model, spec_fields_shown',
        'voice_lead_captured — call_id, intent_at_capture, model',
        'voice_whatsapp_triggered — call_id, content_type',
        'voice_vs_cta_clicked — call_id, model',
        'voice_barge_in — call_id, turn_number',
        'voice_call_ended — call_id, duration_seconds, lead_captured, is_drop_off, call_end_reason',
        'voice_permission_denied — page_url, device_type'
      ]}
    ])
  },
  {
    summary: '[Voice AI] S19 — Phase 0 internal testing: RAG quality, template coverage, latency, STT, POC validation',
    priority: 'High',
    fr: 'GTM Phase 0',
    description: adfDoc([
      { type: 'paragraph', text: 'Structured Phase 0 internal testing and QA benchmark validation before beta rollout. Covers RAG quality, template coverage, SarvamAI TTS, intent classification accuracy, Dynamic Specs Card, and call persistence POC.' },
      { type: 'heading', level: 3, text: 'Acceptance Criteria' },
      { type: 'bullet', items: [
        'RAG quality: ≥90% acceptable response quality on top 100 HT Auto query patterns (rated by 3 internal reviewers)',
        'Template coverage: ≥80% of top 100 queries hit an intent template (validated against HT Auto search logs)',
        'SarvamAI TTS quality validated for Hindi and English by internal team',
        'Intent classification accuracy: ≥90% on 100 labelled benchmark queries',
        'Dynamic Specs Card validated on top 20 models',
        'Call persistence POC (FR1.2) validated for SPA navigation across all major HT Auto page types',
        'Load test: 50 concurrent voice sessions; all latency NFRs verified (≤2s template, ≤3s LLM, ≤500ms classification, ≤1s navigation)',
        'Widget JS bundle size verified ≤100KB gzipped'
      ]}
    ])
  }
];

async function run() {
  const results = [];
  for (const story of stories) {
    const payload = {
      fields: {
        project: { key: 'HTAUT' },
        issuetype: { name: 'Story' },
        summary: story.summary,
        description: story.description,
        priority: { name: story.priority },
        labels: LABELS,
        parent: { key: EPIC_KEY }
      }
    };

    const r = await createIssue(payload);
    if (r.status === 201) {
      const key = r.body.key;
      console.log('✅ ' + key + ' — ' + story.summary.slice(0, 70));
      results.push({ ok: true, key, summary: story.summary });
    } else {
      // Try with customfield_10014 (classic epic link) as fallback
      const payload2 = { ...payload, fields: { ...payload.fields } };
      delete payload2.fields.parent;
      payload2.fields.customfield_10014 = EPIC_KEY;
      const r2 = await createIssue(payload2);
      if (r2.status === 201) {
        const key = r2.body.key;
        console.log('✅ ' + key + ' (epic link fallback) — ' + story.summary.slice(0, 70));
        results.push({ ok: true, key, summary: story.summary });
      } else {
        console.log('❌ FAILED — ' + story.summary.slice(0, 60) + ' | HTTP ' + (r2.status || r.status));
        console.log('   Error: ' + JSON.stringify((r2.body.errors || r2.body.errorMessages || r.body.errors || '').toString().slice(0, 150)));
        results.push({ ok: false, summary: story.summary, error: r2.body });
      }
    }

    // Small delay to avoid rate limiting
    await new Promise(res => setTimeout(res, 300));
  }

  console.log('\n── Summary ──');
  const ok = results.filter(r => r.ok);
  const fail = results.filter(r => !r.ok);
  console.log('Created: ' + ok.length + '/' + results.length);
  if (fail.length > 0) console.log('Failed:  ' + fail.map(f => f.summary.slice(0,50)).join('\n         '));
  console.log(JSON.stringify({ created: ok.length, failed: fail.length, tickets: ok.map(r => r.key) }));
}

run();
