process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
const https = require('https');
const fs = require('fs');
const path = require('path');

const BOARD_KEY = process.argv[2] || 'DPS';
const auth = Buffer.from(process.env.ATLASSIAN_EMAIL + ':' + process.env.ATLASSIAN_API_TOKEN).toString('base64');

function postSearch(body) {
  return new Promise(function(resolve) {
    const payload = JSON.stringify(body);
    const options = {
      hostname: 'htmedia.atlassian.net',
      path: '/rest/api/3/search/jql',
      method: 'POST',
      headers: {
        'Authorization': 'Basic ' + auth,
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload)
      }
    };
    const req = https.request(options, function(res) {
      let data = '';
      res.on('data', function(d) { data += d; });
      res.on('end', function() {
        try { resolve({ ok: res.statusCode < 400, data: JSON.parse(data) }); }
        catch(e) { resolve({ ok: false, data: null }); }
      });
    });
    req.on('error', function(e) { resolve({ ok: false, error: e.message }); });
    req.setTimeout(20000, function() { req.destroy(); resolve({ ok: false, error: 'timeout' }); });
    req.write(payload);
    req.end();
  });
}

async function scan() {
  var allIssues = [];
  var nextPageToken = null;

  console.log('🔍 Scanning ' + BOARD_KEY + ' board (last 365d, max 5000)...');

  do {
    var body = {
      jql: 'project = ' + BOARD_KEY + ' AND updated >= -365d ORDER BY updated DESC',
      maxResults: 100,
      fields: ['summary','issuetype','status','priority','labels','assignee','reporter','description','created','updated']
    };
    if (nextPageToken) body.nextPageToken = nextPageToken;

    var result = await postSearch(body);

    if (!result.ok || !result.data || !result.data.issues) {
      console.log('Search error:', result.error || (result.data && JSON.stringify(result.data).substring(0, 300)));
      break;
    }

    allIssues = allIssues.concat(result.data.issues);
    nextPageToken = result.data.nextPageToken || null;
    process.stdout.write('  Fetched ' + allIssues.length + ' issues...\r');

    if (allIssues.length >= 5000) {
      console.log('\n⚠️  Capped at 5000 issues.');
      break;
    }
  } while (nextPageToken);

  console.log('\n✅ Total issues scanned: ' + allIssues.length);

  // Compute intelligence
  var typeCounts = {}, statusCounts = {}, labelSet = {}, reporters = {}, assignees = {};
  var epics = [], bugs = [];

  allIssues.forEach(function(issue) {
    var f = issue.fields;
    var type = (f.issuetype && f.issuetype.name) || 'Unknown';
    var status = (f.status && f.status.name) || 'Unknown';
    var priority = (f.priority && f.priority.name) || 'None';

    typeCounts[type] = (typeCounts[type] || 0) + 1;
    statusCounts[status] = (statusCounts[status] || 0) + 1;

    if (f.labels) f.labels.forEach(function(l) { labelSet[l] = (labelSet[l] || 0) + 1; });

    if (f.reporter && f.reporter.emailAddress) {
      reporters[f.reporter.emailAddress] = (reporters[f.reporter.emailAddress] || 0) + 1;
    }
    if (f.assignee && f.assignee.emailAddress) {
      assignees[f.assignee.emailAddress] = (assignees[f.assignee.emailAddress] || 0) + 1;
    }

    if (type === 'Epic') epics.push({ key: issue.key, title: f.summary, status: status, priority: priority });
    if (type === 'Bug') bugs.push({ key: issue.key, priority: priority, status: status });
  });

  var topReporters = Object.entries(reporters).sort(function(a,b){return b[1]-a[1];}).slice(0,5).map(function(e){return e[0];});
  var topAssignees = Object.entries(assignees).sort(function(a,b){return b[1]-a[1];}).slice(0,5).map(function(e){return e[0];});
  var openEpics = epics.filter(function(e){ return !['Done','Released','Closed'].includes(e.status); });
  var topLabels = Object.entries(labelSet).sort(function(a,b){return b[1]-a[1];}).slice(0,20).map(function(e){return e[0];});

  // Detect AC format from sample Done stories
  var doneStories = allIssues.filter(function(i){
    return i.fields.issuetype && i.fields.issuetype.name === 'Story' && i.fields.status && i.fields.status.name === 'Done';
  }).slice(0, 20);
  var gwt = 0, bullets = 0, numbered = 0;
  doneStories.forEach(function(s) {
    var desc = s.fields.description ? JSON.stringify(s.fields.description) : '';
    if (desc.match(/given|when|then/i)) gwt++;
    else if (desc.match(/- \[|\* |\u2022/)) bullets++;
    else numbered++;
  });
  var acFormat = gwt >= bullets && gwt >= numbered ? 'given_when_then' : (bullets >= numbered ? 'bullet' : 'numbered');

  var intelligence = {
    scanned_at: new Date().toISOString(),
    total_issues: allIssues.length,
    type_breakdown: typeCounts,
    status_breakdown: statusCounts,
    epics_total: epics.length,
    epics_open: openEpics.length,
    open_epics_sample: openEpics.slice(0, 10),
    bugs_total: bugs.length,
    top_reporters: topReporters,
    top_assignees: topAssignees,
    top_labels: topLabels,
    ac_format: acFormat,
    ac_min_count: 2,
    nfr_baselines: { performance: null, analytics: null, compatibility: null }
  };

  // Save state file
  var stateDir = path.join(__dirname, '../.context');
  var statePath = path.join(stateDir, BOARD_KEY + '.state.json');
  var existingState = {};
  try { existingState = JSON.parse(fs.readFileSync(statePath, 'utf8')); } catch(e) {}

  existingState.board = { key: BOARD_KEY, name: 'Digital Product Strategy', url: 'https://htmedia.atlassian.net/jira/software/projects/' + BOARD_KEY + '/boards' };
  existingState.session = { last_active: new Date().toISOString(), last_user: process.env.ATLASSIAN_EMAIL, session_count: ((existingState.session && existingState.session.session_count) || 0) + 1 };
  existingState.intelligence = intelligence;
  existingState.handoff = existingState.handoff || { last_action: 'Board Intelligence Scan completed', status: 'in_progress', next_step: 'Awaiting BRD input from user to start PRD workflow', blocked_reason: null };
  existingState.active_work = existingState.active_work || { epic_key: null, epic_title: null, prd_status: 'not_started', prd_confluence_url: null, jira_readiness_score: null, jira_readiness_status: 'not_checked' };
  existingState.brd_references = existingState.brd_references || { brd_input_summary: null, keywords_extracted: [], jira_references: [], confluence_references: [], user_exclusions: [], deep_read_completed: [], brd_scope: { success_criteria: [], target_personas: [], platform_scope: { platforms: [], tenants: [] }, out_of_scope: [], business_context: null, approvers: [], design_artifacts: null, confirmed_at: null }, saved_at: null };
  existingState.competitive_research = existingState.competitive_research || { feature: null, rounds_completed: 0, competitors_evaluated: [], urls_scraped: [], perplexity_queries: [], key_findings: null, differentiation_opportunities: [], human_approved: false, approved_at: null, saved_at: null };
  existingState.decisions = existingState.decisions || [];
  existingState.pending_actions = existingState.pending_actions || [];
  existingState.stakeholders = existingState.stakeholders || { product_manager: process.env.ATLASSIAN_EMAIL, engineering_lead: null, design_lead: null, executive_sponsor: null };

  fs.writeFileSync(statePath, JSON.stringify(existingState, null, 2));
  console.log('🗃️  State saved: .context/' + BOARD_KEY + '.state.json');

  // Print summary
  console.log('\n--- Board Intelligence Report: ' + BOARD_KEY + ' ---');
  console.log('Total Issues:  ' + allIssues.length);
  console.log('Epics:         ' + epics.length + ' total | ' + openEpics.length + ' open');
  console.log('Bugs:          ' + bugs.length);
  console.log('Type breakdown:', JSON.stringify(typeCounts));
  console.log('Top reporters: ', topReporters.join(', ') || 'N/A');
  console.log('Top assignees: ', topAssignees.join(', ') || 'N/A');
  console.log('Top labels:    ', topLabels.slice(0,10).join(', ') || 'none');
  console.log('AC format:     ', acFormat);
  if (openEpics.length > 0) {
    console.log('\nOpen Epics (sample):');
    openEpics.slice(0,5).forEach(function(e){ console.log('  ' + e.key + ' | ' + e.status + ' | ' + e.title); });
  }
  console.log('\n✅ Scan complete: ' + BOARD_KEY + ' — ' + allIssues.length + ' issues indexed');
}

scan().catch(function(e) { console.log('ERROR:', e.message); });
