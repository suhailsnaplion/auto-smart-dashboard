#!/usr/bin/env node
/**
 * CMP PRD Publisher — Confluence REST API
 * Publishes all 4 PRD markdown files to a selected Confluence space.
 *
 * Usage:
 *   node scripts/publish-to-confluence.js
 *
 * Requires env vars:
 *   ATLASSIAN_API_TOKEN
 *   ATLASSIAN_EMAIL
 */

const https = require("https");
const fs = require("fs");
const path = require("path");
const readline = require("readline");

// Allow self-signed certificates (corporate proxy/VPN environments)
process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

// ── Config ────────────────────────────────────────────────────────────────────
const BASE_URL = "htmedia.atlassian.net";

// Accept credentials from CLI args: node publish.js EMAIL TOKEN SPACE_KEY
// or from environment variables
const args = process.argv.slice(2);
const EMAIL = args[0] || process.env.ATLASSIAN_EMAIL;
const TOKEN = args[1] || process.env.ATLASSIAN_API_TOKEN;
const SPACE_KEY_ARG = args[2] || null;   // e.g. "DPS" — skips the interactive prompt

if (!TOKEN || !EMAIL) {
  console.error("\n❌  Missing credentials.");
  console.error("    Usage: node scripts/publish-to-confluence.js YOUR_EMAIL YOUR_TOKEN SPACE_KEY\n");
  console.error("    Example: node scripts/publish-to-confluence.js me@htmedia.in ATATT3x... DPS\n");
  process.exit(1);
}

const AUTH = Buffer.from(`${EMAIL}:${TOKEN}`).toString("base64");

// ── PRD files to publish (in order) ──────────────────────────────────────────
const PRD_FILES = [
  {
    file: "RESEARCH-SUMMARY.md",
    title: "CMP — Research Summary & Gap Analysis",
    order: 1,
  },
  {
    file: "PRD-MODULE1-CAMPAIGN-CONFIG-v1.0.md",
    title: "PRD — Module 1: Campaign Configuration — v1.0",
    order: 2,
  },
  {
    file: "PRD-MODULE2-AUTOMATION-ACTIVATION-v1.0.md",
    title: "PRD — Module 2: Campaign Automation & Activation — v1.0",
    order: 3,
  },
  {
    file: "PRD-MODULE4-DATA-CDP-DMP-v1.0.md",
    title: "PRD — Module 4: Data Pipelines, CDP & DMP — v1.0",
    order: 4,
  },
  {
    file: "PRD-MODULE5-REPORTING-ANALYTICS-v1.0.md",
    title: "PRD — Module 5: Reporting & Analytics — v1.0",
    order: 5,
  },
];

// ── Helpers ───────────────────────────────────────────────────────────────────
function apiRequest(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: BASE_URL,
      path,
      method,
      headers: {
        Authorization: `Basic ${AUTH}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    };

    const req = https.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });

    req.on("error", reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

function prompt(question) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

// ── Minimal Markdown → Confluence Storage Format converter ───────────────────
function mdToConfluence(md) {
  let html = md

    // Escape XML special chars first (in code blocks, handled separately)
    // Code blocks (``` ... ```) — convert to Confluence code macro
    .replace(
      /```(\w*)\n([\s\S]*?)```/g,
      (_, lang, code) =>
        `<ac:structured-macro ac:name="code"><ac:parameter ac:name="language">${
          lang || "text"
        }</ac:parameter><ac:plain-text-body><![CDATA[${code.trim()}]]></ac:plain-text-body></ac:structured-macro>`
    )

    // Inline code
    .replace(/`([^`]+)`/g, "<code>$1</code>")

    // H1–H4 headings
    .replace(/^#### (.+)$/gm, "<h4>$1</h4>")
    .replace(/^### (.+)$/gm, "<h3>$1</h3>")
    .replace(/^## (.+)$/gm, "<h2>$1</h2>")
    .replace(/^# (.+)$/gm, "<h1>$1</h1>")

    // Bold + italic
    .replace(/\*\*\*(.+?)\*\*\*/g, "<strong><em>$1</em></strong>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")

    // Horizontal rule
    .replace(/^---+$/gm, "<hr/>")

    // Tables — convert markdown tables to Confluence HTML tables
    .replace(/((?:\|.+\|\n)+)/g, (tableBlock) => {
      const rows = tableBlock.trim().split("\n");
      let tableHtml = '<table><tbody>';
      let isHeader = true;
      for (const row of rows) {
        if (/^\|[-|: ]+\|$/.test(row)) {
          isHeader = false;
          continue;
        }
        const cells = row
          .split("|")
          .slice(1, -1)
          .map((c) => c.trim());
        const tag = isHeader ? "th" : "td";
        tableHtml += `<tr>${cells
          .map((c) => `<${tag}><p>${c}</p></${tag}>`)
          .join("")}</tr>`;
        if (isHeader) isHeader = false;
      }
      tableHtml += "</tbody></table>";
      return tableHtml;
    })

    // Unordered list items (collect consecutive lines)
    .replace(/((?:^- .+$\n?)+)/gm, (block) => {
      const items = block
        .trim()
        .split("\n")
        .map((l) => `<li>${l.replace(/^- /, "")}</li>`)
        .join("");
      return `<ul>${items}</ul>`;
    })

    // Ordered list items
    .replace(/((?:^\d+\. .+$\n?)+)/gm, (block) => {
      const items = block
        .trim()
        .split("\n")
        .map((l) => `<li>${l.replace(/^\d+\. /, "")}</li>`)
        .join("");
      return `<ol>${items}</ol>`;
    })

    // Paragraphs — wrap non-tagged lines
    .replace(/^(?!<[a-z\/]|$)(.+)$/gm, "<p>$1</p>")

    // Clean up empty lines
    .replace(/^\s*$/gm, "");

  return html;
}

// ── Main ──────────────────────────────────────────────────────────────────────
async function main() {
  console.log("\n🚀  CMP PRD Publisher — Confluence\n");

  // Step 1 — Test credentials
  process.stdout.write("🔐  Verifying credentials... ");
  const authTest = await apiRequest(
    "GET",
    "/wiki/rest/api/space?limit=1&type=global"
  );
  if (authTest.status === 401 || authTest.status === 403) {
    console.log("❌  FAILED");
    console.error(
      `\n    ${authTest.status} Unauthorized — check ATLASSIAN_API_TOKEN and ATLASSIAN_EMAIL.\n`
    );
    process.exit(1);
  }
  console.log("✅  Credentials valid\n");

  // Step 2 — Fetch spaces
  process.stdout.write("📚  Fetching Confluence spaces... ");
  const spacesRes = await apiRequest(
    "GET",
    "/wiki/rest/api/space?limit=50&type=global&expand=description.plain"
  );
  if (spacesRes.status !== 200) {
    console.log("❌  Failed to fetch spaces");
    console.error(spacesRes.body);
    process.exit(1);
  }

  const spaces = spacesRes.body.results || [];
  console.log(`✅  ${spaces.length} spaces found\n`);

  console.log(
    "📋  Available Confluence Spaces:\n" + "─".repeat(60)
  );
  console.log(
    `  ${"#".padEnd(4)} ${"Key".padEnd(12)} ${"Space Name"}`
  );
  console.log("  " + "─".repeat(56));
  spaces.forEach((s, i) => {
    console.log(
      `  ${String(i + 1).padEnd(4)} ${s.key.padEnd(12)} ${s.name}`
    );
  });
  console.log();

  let spaceInput;
  if (SPACE_KEY_ARG) {
    spaceInput = SPACE_KEY_ARG;
    console.log(`📌  Using space key from argument: ${spaceInput}`);
  } else {
    spaceInput = await prompt(
      "Enter the space number or type the space key directly: "
    );
  }

  let selectedSpace;
  if (/^\d+$/.test(spaceInput)) {
    selectedSpace = spaces[parseInt(spaceInput, 10) - 1];
  } else {
    selectedSpace = spaces.find(
      (s) => s.key.toLowerCase() === spaceInput.toLowerCase()
    );
  }

  if (!selectedSpace) {
    // Try direct lookup by key
    process.stdout.write(`\n🔍  Looking up space "${spaceInput}" directly... `);
    const directRes = await apiRequest("GET", `/wiki/rest/api/space/${spaceInput.toUpperCase()}`);
    if (directRes.status === 200 && directRes.body.key) {
      selectedSpace = directRes.body;
      console.log(`✅  Found: [${selectedSpace.key}] ${selectedSpace.name}`);
    } else {
      console.error("\n❌  Space not found. Check the key and try again.\n");
      process.exit(1);
    }
  }

  console.log(`\n✅  Selected: [${selectedSpace.key}] ${selectedSpace.name}\n`);

  // Step 3 — Optional parent page (skip prompt entirely — publish at root)
  const parentInput = null;
  let parentId = null;

  if (parentInput) {
    process.stdout.write(`🔍  Searching for parent page "${parentInput}"... `);
    const searchRes = await apiRequest(
      "GET",
      `/wiki/rest/api/content/search?cql=space=${selectedSpace.key}+AND+title="${encodeURIComponent(
        parentInput
      )}"&limit=5`
    );
    if (
      searchRes.status === 200 &&
      searchRes.body.results &&
      searchRes.body.results.length > 0
    ) {
      parentId = searchRes.body.results[0].id;
      console.log(
        `\n✅  Found: "${searchRes.body.results[0].title}" (ID: ${parentId})\n`
      );
    } else {
      console.log(
        "\n⚠️   Page not found — publishing at root of space instead.\n"
      );
    }
  }

  // Step 4 — Create a parent container page for the CMP PRDs
  console.log("📄  Creating container page: CMP — Campaign Management Platform PRDs...");
  const containerTitle = "CMP — Campaign Management Platform PRDs";
  const containerBody = `<p>This section contains all Product Requirements Documents (PRDs) for the Campaign Management Platform (CMP).</p>
<p>Generated: ${new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })}</p>
<table><tbody>
<tr><th><p>Module</p></th><th><p>Document</p></th><th><p>Status</p></th></tr>
<tr><td><p>Research</p></td><td><p>Research Summary &amp; Gap Analysis</p></td><td><p>Draft</p></td></tr>
<tr><td><p>Module 1</p></td><td><p>Campaign Configuration</p></td><td><p>Draft</p></td></tr>
<tr><td><p>Module 2</p></td><td><p>Campaign Automation &amp; Activation</p></td><td><p>Draft</p></td></tr>
<tr><td><p>Module 4</p></td><td><p>Data Pipelines, CDP &amp; DMP</p></td><td><p>Draft</p></td></tr>
<tr><td><p>Module 5</p></td><td><p>Reporting &amp; Analytics</p></td><td><p>Draft</p></td></tr>
</tbody></table>`;

  const containerPayload = {
    type: "page",
    title: containerTitle,
    space: { key: selectedSpace.key },
    body: {
      storage: {
        value: containerBody,
        representation: "storage",
      },
    },
    ...(parentId ? { ancestors: [{ id: parentId }] } : {}),
  };

  // Check if container page already exists
  const existingCheck = await apiRequest(
    "GET",
    `/wiki/rest/api/content?title=${encodeURIComponent(
      containerTitle
    )}&spaceKey=${selectedSpace.key}&expand=version`
  );
  let containerId;
  if (
    existingCheck.status === 200 &&
    existingCheck.body.results &&
    existingCheck.body.results.length > 0
  ) {
    containerId = existingCheck.body.results[0].id;
    console.log(`  ♻️  Container page already exists (ID: ${containerId}) — using it.\n`);
  } else {
    const containerRes = await apiRequest(
      "POST",
      "/wiki/rest/api/content",
      containerPayload
    );
    if (containerRes.status === 200 || containerRes.status === 201) {
      containerId = containerRes.body.id;
      console.log(
        `  ✅  Container page created (ID: ${containerId})\n`
      );
    } else {
      console.error("  ❌  Failed to create container page:");
      console.error(containerRes.body);
      console.log("\n  Continuing to publish individual pages at space root...\n");
    }
  }

  // Step 5 — Publish each PRD
  const ROOT = path.join(__dirname, "..");
  const results = [];

  for (const prd of PRD_FILES) {
    const filePath = path.join(ROOT, prd.file);
    if (!fs.existsSync(filePath)) {
      console.log(`  ⚠️   File not found: ${prd.file} — skipping`);
      continue;
    }

    process.stdout.write(`📤  Publishing: ${prd.title}... `);
    const md = fs.readFileSync(filePath, "utf8");
    const storageContent = mdToConfluence(md);

    const pagePayload = {
      type: "page",
      title: prd.title,
      space: { key: selectedSpace.key },
      body: {
        storage: {
          value: storageContent,
          representation: "storage",
        },
      },
      ancestors: containerId
        ? [{ id: containerId }]
        : parentId
        ? [{ id: parentId }]
        : [],
    };

    // Check if page already exists
    const existing = await apiRequest(
      "GET",
      `/wiki/rest/api/content?title=${encodeURIComponent(
        prd.title
      )}&spaceKey=${selectedSpace.key}&expand=version`
    );

    let res;
    if (
      existing.status === 200 &&
      existing.body.results &&
      existing.body.results.length > 0
    ) {
      // Update existing page
      const existingPage = existing.body.results[0];
      const newVersion = existingPage.version.number + 1;
      res = await apiRequest(
        "PUT",
        `/wiki/rest/api/content/${existingPage.id}`,
        {
          ...pagePayload,
          version: { number: newVersion },
        }
      );
      if (res.status === 200) {
        const url = `https://${BASE_URL}/wiki${res.body._links?.webui || `/spaces/${selectedSpace.key}/pages/${existingPage.id}`}`;
        console.log(`✅  Updated`);
        console.log(`     🔗 ${url}`);
        results.push({ title: prd.title, url, status: "updated" });
      } else {
        console.log(`❌  Failed (${res.status})`);
        console.error("    ", JSON.stringify(res.body).substring(0, 200));
        results.push({ title: prd.title, url: null, status: "failed" });
      }
    } else {
      // Create new page
      res = await apiRequest("POST", "/wiki/rest/api/content", pagePayload);
      if (res.status === 200 || res.status === 201) {
        const url = `https://${BASE_URL}/wiki${res.body._links?.webui || `/spaces/${selectedSpace.key}/pages/${res.body.id}`}`;
        console.log(`✅  Created`);
        console.log(`     🔗 ${url}`);
        results.push({ title: prd.title, url, status: "created" });
      } else {
        console.log(`❌  Failed (${res.status})`);
        console.error("    ", JSON.stringify(res.body).substring(0, 200));
        results.push({ title: prd.title, url: null, status: "failed" });
      }
    }
  }

  // Step 6 — Summary
  console.log("\n" + "═".repeat(60));
  console.log("📋  PUBLISH SUMMARY");
  console.log("═".repeat(60));
  for (const r of results) {
    const icon = r.status === "failed" ? "❌" : "✅";
    console.log(`\n${icon}  ${r.title}`);
    if (r.url) console.log(`     ${r.url}`);
  }
  const success = results.filter((r) => r.status !== "failed").length;
  const failed = results.filter((r) => r.status === "failed").length;
  console.log(
    `\n${"─".repeat(60)}\n  ${success} published successfully${
      failed > 0 ? ` | ${failed} failed` : ""
    }\n`
  );
}

main().catch((err) => {
  console.error("\n❌  Unexpected error:", err.message);
  process.exit(1);
});
