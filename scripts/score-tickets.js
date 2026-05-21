const tickets = JSON.parse(require('fs').readFileSync('/tmp/tickets-raw.json', 'utf8'));

tickets.forEach(t => {
  const desc = t.descText || '';
  const hasUserStory = /as a .+i want .+so that/i.test(desc);
  const hasAC = /acceptance criteri/i.test(desc);
  const hasDescription = desc.trim().length > 80;
  const hasFigma = /figma|mockup|wireframe/i.test(desc);
  const hasDeps = (t.issueLinks && t.issueLinks.length > 0) || /action required|htaut-\d{4,}/i.test(desc);
  const hasNFR = /\d+ms|\d+ second|latency|≤|gzip|kb|compat|browser|analytics event/i.test(desc);
  const epicLinked = !!t.parentKey;
  const prioritySet = !!t.priority && t.priority !== 'null';

  // Count bullet AC items (approximate from repeated patterns)
  const acBulletMatches = desc.match(/\n[^\n]{10,}/g) || [];

  console.log(JSON.stringify({
    key: t.key,
    title: t.summary.slice(0, 65),
    priority: t.priority,
    epicLinked,
    parentKey: t.parentKey,
    hasDescription,
    hasUserStory,
    hasAC,
    acItems: acBulletMatches.length,
    hasFigma,
    hasDeps,
    hasNFR,
    assignee: t.assignee,
    labelCount: t.labels.length,
    descLen: desc.length
  }));
});
