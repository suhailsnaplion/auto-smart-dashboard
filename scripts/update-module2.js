#!/usr/bin/env node
/**
 * Updates only Module 2 PRD on Confluence.
 * Usage: node scripts/update-module2.js EMAIL TOKEN
 */

const https = require("https");
const fs = require("fs");
const path = require("path");

process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

const BASE_URL = "htmedia.atlassian.net";
const PAGE_ID = "1590427649"; // PRD — Module 2: Campaign Automation & Activation — v1.0

const args = process.argv.slice(2);
const EMAIL = args[0] || process.env.ATLASSIAN_EMAIL;
const TOKEN = args[1] || process.env.ATLASSIAN_API_TOKEN;

if (!EMAIL || !TOKEN) {
  console.error("\n❌  Usage: node scripts/update-module2.js EMAIL TOKEN\n");
  process.exit(1);
}

const AUTH = Buffer.from(`${EMAIL}:${TOKEN}`).toString("base64");

function apiRequest(method, urlPath, body = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: BASE_URL,
      path: urlPath,
      method,
      headers: {
        Authorization: `Basic ${AUTH}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    };
    const req = https.request(options, (res) => {
      let data = "";
      res.on("data", (c) => (data += c));
      res.on("end", () => {
        try { resolve({ status: res.statusCode, body: JSON.parse(data) }); }
        catch { resolve({ status: res.statusCode, body: data }); }
      });
    });
    req.on("error", reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

function mdToConfluence(md) {
  return md
    .replace(/```(\w*)\n([\s\S]*?)```/g, (_, lang, code) =>
      `<ac:structured-macro ac:name="code"><ac:parameter ac:name="language">${lang || "text"}</ac:parameter><ac:plain-text-body><![CDATA[${code.trim()}]]></ac:plain-text-body></ac:structured-macro>`)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/^#### (.+)$/gm, "<h4>$1</h4>")
    .replace(/^### (.+)$/gm, "<h3>$1</h3>")
    .replace(/^## (.+)$/gm, "<h2>$1</h2>")
    .replace(/^# (.+)$/gm, "<h1>$1</h1>")
    .replace(/\*\*\*(.+?)\*\*\*/g, "<strong><em>$1</em></strong>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/^---+$/gm, "<hr/>")
    .replace(/((?:\|.+\|\n)+)/g, (tableBlock) => {
      const rows = tableBlock.trim().split("\n");
      let html = "<table><tbody>";
      let isHeader = true;
      for (const row of rows) {
        if (/^\|[-|: ]+\|$/.test(row)) { isHeader = false; continue; }
        const cells = row.split("|").slice(1, -1).map((c) => c.trim());
        const tag = isHeader ? "th" : "td";
        html += `<tr>${cells.map((c) => `<${tag}><p>${c}</p></${tag}>`).join("")}</tr>`;
        if (isHeader) isHeader = false;
      }
      return html + "</tbody></table>";
    })
    .replace(/((?:^- .+$\n?)+)/gm, (block) =>
      `<ul>${block.trim().split("\n").map((l) => `<li>${l.replace(/^- /, "")}</li>`).join("")}</ul>`)
    .replace(/((?:^\d+\. .+$\n?)+)/gm, (block) =>
      `<ol>${block.trim().split("\n").map((l) => `<li>${l.replace(/^\d+\. /, "")}</li>`).join("")}</ol>`)
    .replace(/^(?!<[a-z\/]|$)(.+)$/gm, "<p>$1</p>")
    .replace(/^\s*$/gm, "");
}

async function main() {
  console.log("\n🔄  Updating Module 2 PRD on Confluence...\n");

  // Get current version
  process.stdout.write("📄  Fetching current page version... ");
  const current = await apiRequest("GET", `/wiki/rest/api/content/${PAGE_ID}?expand=version`);
  if (current.status !== 200) {
    console.error(`\n❌  Failed to fetch page: ${current.status}`);
    console.error(current.body);
    process.exit(1);
  }
  const currentVersion = current.body.version.number;
  console.log(`✅  Current version: ${currentVersion}`);

  // Read updated markdown
  const mdPath = path.join(__dirname, "..", "PRD-MODULE2-AUTOMATION-ACTIVATION-v1.0.md");
  const markdown = fs.readFileSync(mdPath, "utf8");
  const confluenceBody = mdToConfluence(markdown);

  // Update the page
  process.stdout.write("📤  Uploading updated content... ");
  const updateRes = await apiRequest("PUT", `/wiki/rest/api/content/${PAGE_ID}`, {
    version: { number: currentVersion + 1 },
    title: "PRD — Module 2: Campaign Automation & Activation — v1.0",
    type: "page",
    body: {
      storage: {
        value: confluenceBody,
        representation: "storage",
      },
    },
  });

  if (updateRes.status === 200) {
    console.log("✅  Updated successfully!\n");
    console.log(`🔗  URL: https://htmedia.atlassian.net/wiki/spaces/DPS/pages/${PAGE_ID}`);
  } else {
    console.error(`\n❌  Update failed: ${updateRes.status}`);
    console.error(JSON.stringify(updateRes.body, null, 2));
    process.exit(1);
  }
}

main().catch((err) => { console.error("❌  Error:", err.message); process.exit(1); });
