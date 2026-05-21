const fs = require('fs');
const state = JSON.parse(fs.readFileSync('.context/HTAUT.state.json', 'utf8'));
const now = '2026-04-22T12:00:00Z';

state.active_work.prd_status = 'published';
state.active_work.prd_confluence_url = 'https://htmedia.atlassian.net/wiki/spaces/AF/pages/1647476737/PRD+Voice+AI+Companion+Expert+HT+Auto+v1.0';
state.active_work.epic_key = 'HTAUT-10643';
state.active_work.jira_epic_url = 'https://htmedia.atlassian.net/browse/HTAUT-10643';
state.active_work.jira_epic_created_at = now;

state.handoff.last_action = 'Workflow 1 COMPLETE. PRD published to Confluence AF/1647476737. Jira Epic HTAUT-10643 created and linked. Labels applied: ai-generated, copilot-authored, pm-agent, prd-generated.';
state.handoff.next_step = 'PRD published and Epic created. Pending actions: (1) Legal sign-off on consent text FR11.1, (2) Engineering lead Kishan to confirm SarvamAI SLA + URL mapping API (HTAUT-10339) + WhatsApp API contract + Virtual Showroom URL pattern, (3) Design wireframes for §5.2, (4) Approver sign-offs on PRD §8.';
state.handoff.status = 'completed';
state.session.last_active = now;

if (!state.decisions) state.decisions = [];
state.decisions.push({
  date: '2026-04-22',
  decision: 'PRD-HTAUT-VOICE-AI-v1.0 approved and published to AF Confluence space under Voice AI - PRDs. Jira Epic HTAUT-10643 created.',
  rationale: 'PM approved draft via chat confirmation.'
});

if (!state.pending_actions) state.pending_actions = [];
state.pending_actions.push(
  { id: 10, action: 'Legal sign-off on FR11.1 consent text', owner: 'Legal team', priority: 'high', due: null },
  { id: 11, action: 'Engineering: confirm SarvamAI API SLA and key', owner: 'Kishan', priority: 'high', due: null },
  { id: 12, action: 'Engineering: confirm URL mapping API availability (HTAUT-10339)', owner: 'Kishan', priority: 'high', due: null },
  { id: 13, action: 'Design: produce wireframes for §5.2 (widget, modal, bottom sheet, specs card)', owner: 'Design lead', priority: 'high', due: null },
  { id: 14, action: 'Approver sign-offs on PRD §8 (Engineering, Design, Executive Sponsor)', owner: 'Mohd Suhail', priority: 'medium', due: null }
);

fs.writeFileSync('.context/HTAUT.state.json', JSON.stringify(state, null, 2) + '\n');
console.log('state saved');
