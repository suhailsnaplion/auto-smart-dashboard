const fs = require('fs');
const path = '.context/HTAUT.state.json';
const state = JSON.parse(fs.readFileSync(path, 'utf8'));

// Update session
state.session.last_active = '2026-04-22T10:00:00Z';
state.session.session_count = 2;

// Update handoff
state.handoff.last_action = 'Workflow 0A complete — Voice AI Companion BRD scope locked. All 10 scope questions answered. PRD drafting in progress.';
state.handoff.status = 'in_progress';
state.handoff.next_step = 'PRD-HTAUT-VOICE-AI-COMPANION-v1.0.md is being drafted. On completion, present to user for "approve" command, then create Jira Epic on HTAUT board and publish to Confluence.';

// Update active_work
state.active_work.epic_key = null;
state.active_work.epic_title = 'Voice AI Companion — Expert voice assistant for auto.hindustantimes.com';
state.active_work.prd_status = 'drafting';
state.active_work.prd_confluence_url = null;

// Update brd_references for Voice AI Companion
state.brd_references = {
  brd_input_summary: 'Voice AI Companion ("Expert") for auto.hindustantimes.com — browser STT + SarvamAI TTS + RAG/OpenAI responses + intent-powered auto-navigation + bottom sheet fallback + lead capture + WhatsApp integration + call analytics + quality scoring. Web only, HT Auto tenant.',
  keywords_extracted: ['voice AI', 'AI companion', 'RAG', 'OpenAI', 'SarvamAI', 'STT', 'TTS', 'lead capture', 'intent navigation', 'call analytics', 'quality score', 'bottom sheet', 'WhatsApp integration', 'multi-language', 'data pipeline'],
  jira_references: [
    { key: 'HTAUT-10135', title: 'Storing intent and purchase data in one place', type: 'Story', status: 'In QA', url: 'https://htmedia.atlassian.net/browse/HTAUT-10135', relevance: 'Dependency — unified intent data store; voice call intents written here', include_in_prd: true },
    { key: 'HTAUT-10136', title: 'User Interest & Purchase Intent Storage + Recording Validation', type: 'Story', status: 'In QA', url: 'https://htmedia.atlassian.net/browse/HTAUT-10136', relevance: 'Dependency — intent recording layer that voice bot reads and writes', include_in_prd: true },
    { key: 'HTAUT-10181', title: 'Lead Nurturing & Verification Flow – (CPL)', type: 'Story', status: 'In Dev', url: 'https://htmedia.atlassian.net/browse/HTAUT-10181', relevance: 'Integration — voice-captured leads must flow into CPL lead pipeline', include_in_prd: true },
    { key: 'HTAUT-8860', title: 'Integration Auto Lead Form SDK on LM', type: 'Story', status: 'Ready For Release', url: 'https://htmedia.atlassian.net/browse/HTAUT-8860', relevance: 'Dependency — lead schema must be compatible with Lead Form SDK', include_in_prd: true },
    { key: 'HTAUT-10339', title: 'KT — AI Agent', type: 'Story', status: 'In Dev', url: 'https://htmedia.atlassian.net/browse/HTAUT-10339', relevance: 'Related — existing AI agent KT; check for architecture overlap with voice layer', include_in_prd: true }
  ],
  confluence_references: [
    { title: 'PRD - Voice AI Support Agent - v1.0', space: 'AF', url: 'https://htmedia.atlassian.net/wiki/spaces/AF/pages/1599602720', relevance: 'Architecture patterns for voice AI — §1.3 Reference', include_in_prd: true },
    { title: 'Voice AI - Claude 7-Day Blueprint', space: 'AF', url: 'https://htmedia.atlassian.net/wiki/spaces/AF/pages/1600159786', relevance: 'Implementation blueprint — §7.2 Dependencies', include_in_prd: true },
    { title: 'AskHT Search Process Overview', space: 'EL', url: 'https://htmedia.atlassian.net/wiki/spaces/EL/pages/1572634625', relevance: 'RAG pipeline reference — §7.2 Dependencies', include_in_prd: true },
    { title: 'PRD – HT Auto Interactive Battery Exploded View (EV Bikes)', space: 'DPS', url: 'https://htmedia.atlassian.net/wiki/spaces/DPS/pages/1603895304', relevance: 'Bottom sheet UI design pattern reference — §5.3 Design', include_in_prd: true },
    { title: 'Data Platform', space: 'EL', url: 'https://htmedia.atlassian.net/wiki/spaces/EL/pages/1491697746', relevance: 'Data pipeline architecture — §7.2 Dependencies', include_in_prd: true }
  ],
  user_exclusions: [],
  deep_read_completed: [],
  brd_scope: {
    success_criteria: [
      'Voice-captured leads generated per month — primary success metric (no prior baseline; target ≥500/month set post-beta)',
      'Average Session Duration: increase from 100s baseline to ≥180s (80% uplift)',
      'Bounce rate: reduce from 40% baseline to ≤30% (25% reduction)',
      'Primary CTA CTR: increase from 1.5% baseline to ≥3.0% (100% uplift)'
    ],
    target_personas: [
      'Active Buyer — evaluating specific vehicle for purchase; asks price, specs, offers, dealers via voice; highest intent',
      'Auto Enthusiast — follows launches and comparisons; uses voice to explore and compare models',
      'Casual Explorer — browsing content; low intent; voice discovery may convert to lead'
    ],
    platform_scope: { platforms: ['Web', 'MWeb'], tenants: ['HT Auto'] },
    user_research_data: {
      status: 'provided',
      data_points: ['Current Average Session Duration: 100 seconds', 'Current Bounce Rate: 40%', 'Current Primary CTA CTR: 1.5%'],
      source: 'Product analytics — provided by PM (Mohd Suhail) on 2026-04-22',
      collected_at: '2026-04-22'
    },
    out_of_scope: [
      'Human agent escalation / live handoff to real person',
      'Native iOS/Android app',
      'WhatsApp as primary voice channel (WhatsApp send-details is a trigger only)',
      'Vehicle marketplace / inventory integration',
      'Personalised recommendations based on browsing history (v1.1)'
    ],
    business_context: 'User research revealed HT Auto users need expert guidance when evaluating vehicles. AI can replicate expert advisory experience at scale, improving engagement and generating qualified auto purchase leads.',
    approvers: ['mohd.suhail@htdigital.in'],
    design_artifacts: null,
    confirmed_at: '2026-04-22T10:00:00Z'
  },
  saved_at: '2026-04-22T10:00:00Z'
};

// Add decision about this being a new PRD separate from chatbot PRD
state.decisions.push({
  date: '2026-04-22',
  decision: 'Voice AI Companion is a new PRD separate from the prior HT Auto Chatbot (text) PRD. Voice chat was explicitly out-of-scope in the text chatbot PRD. This PRD covers the full voice layer.',
  rationale: 'User requested new PRD for voice feature. PRD-HT-AUTO-CHATBOT-v1.0.md (text chatbot) is a prior completed draft still awaiting its own approval separately.'
});

// Update pending_actions
state.pending_actions = [
  { id: 1, action: 'Create Jira Epic for Voice AI Companion in HTAUT board — pending PRD approval', owner: 'mohd.suhail@htdigital.in', priority: 'high', due: null },
  { id: 2, action: 'Get Confluence access for mohd.suhail@htdigital.in — contact Atlassian admin', owner: 'mohd.suhail@htdigital.in', priority: 'high', due: null },
  { id: 3, action: 'Approve prior HT Auto Chatbot text PRD (PRD-HT-AUTO-CHATBOT-v1.0.md) — still pending from prior session', owner: 'mohd.suhail@htdigital.in', priority: 'medium', due: null },
  { id: 4, action: 'Confirm SarvamAI API SLA and define TTS fallback provider', owner: 'mohd.suhail@htdigital.in', priority: 'high', due: null },
  { id: 5, action: 'Confirm WhatsApp integration trigger API contract with engineering', owner: 'mohd.suhail@htdigital.in', priority: 'high', due: null },
  { id: 6, action: 'Define OpenAI API cost budget for voice calls at scale', owner: 'mohd.suhail@htdigital.in', priority: 'high', due: null }
];

fs.writeFileSync(path, JSON.stringify(state, null, 2) + '\n');
console.log('State updated successfully');
