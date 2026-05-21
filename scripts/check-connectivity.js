const https = require('https');
const email = process.env.ATLASSIAN_EMAIL;
const token = process.env.ATLASSIAN_API_TOKEN;
const auth = Buffer.from(email + ':' + token).toString('base64');

function apiGet(path, label) {
  return new Promise(function(resolve) {
    const options = {
      hostname: 'htmedia.atlassian.net',
      path: path,
      headers: { 'Authorization': 'Basic ' + auth, 'Accept': 'application/json' }
    };
    const req = https.get(options, function(res) {
      let data = '';
      res.on('data', function(d) { data += d; });
      res.on('end', function() {
        const status = res.statusCode;
        let json = null;
        try { json = JSON.parse(data); } catch(e) {}
        resolve({ ok: status < 400, status: status, data: json });
      });
    });
    req.on('error', function(e) {
      resolve({ ok: false, status: 0, error: e.message });
    });
    req.setTimeout(12000, function() {
      req.destroy();
      resolve({ ok: false, status: 0, error: 'timeout' });
    });
  });
}

async function run() {
  console.log('--- Check 2: Jira ---');
  const jira = await apiGet('/rest/api/3/myself', 'Jira');
  if (jira.ok && jira.data && jira.data.displayName) {
    console.log('OK Jira HTTP ' + jira.status);
    console.log('User: ' + jira.data.displayName + ' <' + jira.data.emailAddress + '>');
  } else {
    console.log('FAIL Jira HTTP ' + jira.status + (jira.error ? ' ' + jira.error : ''));
  }

  console.log('--- Check 3: Confluence ---');
  const conf = await apiGet('/wiki/rest/api/space?limit=1', 'Confluence');
  if (conf.ok) {
    console.log('OK Confluence HTTP ' + conf.status);
  } else {
    console.log('FAIL Confluence HTTP ' + conf.status + (conf.error ? ' ' + conf.error : ''));
  }

  console.log('--- Check 4: Credentials ---');
  if (jira.ok && conf.ok) {
    console.log('OK Credentials valid');
  } else if (jira.status === 401 || jira.status === 403) {
    console.log('FAIL 401/403 — check ATLASSIAN_API_TOKEN and ATLASSIAN_EMAIL');
  } else {
    console.log('FAIL Connectivity issue');
  }

  console.log('--- Check 5: Fetch Projects ---');
  const projects = await apiGet('/rest/api/3/project/search?maxResults=100&orderBy=name', 'Projects');
  if (projects.ok && projects.data && projects.data.values) {
    const list = projects.data.values;
    console.log('OK Found ' + list.length + ' projects');
    list.forEach(function(p, i) {
      console.log((i+1) + '|' + p.key + '|' + p.name);
    });
  } else {
    console.log('FAIL Projects HTTP ' + projects.status);
  }
}

run().catch(function(e) { console.log('ERROR: ' + e.message); });
