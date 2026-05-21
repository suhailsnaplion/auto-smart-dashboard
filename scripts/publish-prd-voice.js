const https = require('https');
const fs = require('fs');

const SPACE_KEY = 'AF';
const PARENT_PAGE_ID = '1596981296'; // "Voice AI - PRDs"
const PAGE_TITLE = 'PRD \u2013 Voice AI Companion (Expert) \u2013 HT Auto \u2013 v1.0';
const API_TOKEN = process.env.ATLASSIAN_API_TOKEN;
const AUTH = Buffer.from('mohd.suhail@htdigital.in:' + API_TOKEN).toString('base64');

// ── Markdown → Confluence Storage Format Converter ──────────────────────────

function mdToStorage(md) {
  const lines = md.split('\n');
  let html = '';
  let i = 0;

  function escapeHtml(s) {
    return s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function inlineFormat(s) {
    s = escapeHtml(s);
    // Bold+italic
    s = s.replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>');
    // Bold
    s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    // Italic
    s = s.replace(/\*(.+?)\*/g, '<em>$1</em>');
    // Inline code
    s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
    // Links [text](url)
    s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
    return s;
  }

  function parseTableBlock(tableLines) {
    let out = '<table><tbody>';
    let headerDone = false;
    for (const line of tableLines) {
      if (/^\|[-| :]+\|$/.test(line.trim())) {
        headerDone = true;
        continue;
      }
      const cells = line.trim().replace(/^\||\|$/g, '').split('|');
      const tag = !headerDone ? 'th' : 'td';
      out += '<tr>' + cells.map(c => `<${tag}><p>${inlineFormat(c.trim())}</p></${tag}>`).join('') + '</tr>';
      if (!headerDone) headerDone = true;
    }
    out += '</tbody></table>';
    return out;
  }

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    if (line.startsWith('```')) {
      const lang = line.slice(3).trim() || 'text';
      i++;
      let code = '';
      while (i < lines.length && !lines[i].startsWith('```')) {
        code += lines[i] + '\n';
        i++;
      }
      i++; // consume closing ```
      html += `<ac:structured-macro ac:name="code"><ac:parameter ac:name="language">${escapeHtml(lang)}</ac:parameter><ac:plain-text-body><![CDATA[${code}]]></ac:plain-text-body></ac:structured-macro>`;
      continue;
    }

    // Table block — collect all consecutive table lines
    if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
      const tableLines = [];
      while (i < lines.length && lines[i].trim().startsWith('|') && lines[i].trim().endsWith('|')) {
        tableLines.push(lines[i]);
        i++;
      }
      html += parseTableBlock(tableLines);
      continue;
    }

    // Horizontal rule
    if (/^---+$/.test(line.trim())) {
      html += '<hr/>';
      i++;
      continue;
    }

    // ATX headings
    const h = line.match(/^(#{1,6})\s+(.*)/);
    if (h) {
      const level = h[1].length;
      html += `<h${level}>${inlineFormat(h[2])}</h${level}>`;
      i++;
      continue;
    }

    // Unordered list item
    if (/^[\s]*[-*+]\s+/.test(line) && !line.startsWith('```')) {
      let listItems = '';
      while (i < lines.length && /^[\s]*[-*+]\s+/.test(lines[i])) {
        const text = lines[i].replace(/^[\s]*[-*+]\s+/, '');
        listItems += `<li>${inlineFormat(text)}</li>`;
        i++;
      }
      html += `<ul>${listItems}</ul>`;
      continue;
    }

    // Ordered list item
    if (/^\d+\.\s+/.test(line)) {
      let listItems = '';
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        const text = lines[i].replace(/^\d+\.\s+/, '');
        listItems += `<li>${inlineFormat(text)}</li>`;
        i++;
      }
      html += `<ol>${listItems}</ol>`;
      continue;
    }

    // Blank line
    if (line.trim() === '') {
      i++;
      continue;
    }

    // Default: paragraph
    html += `<p>${inlineFormat(line.trim())}</p>`;
    i++;
  }

  return html;
}

// ── Main ─────────────────────────────────────────────────────────────────────

const md = fs.readFileSync('PRD-HTAUT-VOICE-AI-COMPANION-v1.0.md', 'utf8');
const storageBody = mdToStorage(md);

const payload = JSON.stringify({
  type: 'page',
  title: PAGE_TITLE,
  space: { key: SPACE_KEY },
  ancestors: [{ id: PARENT_PAGE_ID }],
  body: {
    storage: {
      value: storageBody,
      representation: 'storage'
    }
  }
});

const options = {
  hostname: 'htmedia.atlassian.net',
  path: '/wiki/rest/api/content',
  method: 'POST',
  headers: {
    'Authorization': 'Basic ' + AUTH,
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'Content-Length': Buffer.byteLength(payload)
  }
};

console.log('Publishing PRD to Confluence...');
console.log('  Space:  ' + SPACE_KEY);
console.log('  Title:  ' + PAGE_TITLE);
console.log('  Parent: ' + PARENT_PAGE_ID);

const req = https.request(options, res => {
  let data = '';
  res.on('data', c => data += c);
  res.on('end', () => {
    const r = JSON.parse(data);
    if (res.statusCode === 200 || res.statusCode === 201) {
      const url = 'https://htmedia.atlassian.net/wiki' + (r._links && r._links.webui ? r._links.webui : '/spaces/AF/pages/' + r.id);
      console.log('\n✅ PUBLISHED');
      console.log('   Page ID: ' + r.id);
      console.log('   URL:     ' + url);
      console.log(JSON.stringify({ ok: true, id: r.id, url }));
    } else {
      console.log('\n❌ FAILED — HTTP ' + res.statusCode);
      console.log(JSON.stringify({ ok: false, status: res.statusCode, message: r.message || r, data: r }));
    }
  });
});
req.on('error', e => { console.log('❌ Request error: ' + e.message); });
req.write(payload);
req.end();
