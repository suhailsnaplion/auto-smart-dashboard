# Product Manager Agent — Setup & User Guide

> **Agent:** `product-manager` · **Model:** Claude Sonnet 4.5 · **Platform:** GitHub Copilot CLI

A senior Product Manager AI agent that generates PRDs from BRDs, publishes to Confluence, validates Jira tickets for tech-team readiness, and conducts web/competitive research on demand.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Environment Setup](#environment-setup)
3. [MCP Server Configuration](#mcp-server-configuration)
4. [Directory Structure](#directory-structure)
5. [Workflows](#workflows)
6. [How to Use](#how-to-use)
7. [Enforcement Rules for Users](#enforcement-rules-for-users)
8. [Troubleshooting](#troubleshooting)

---

## Prerequisites

| Requirement | Minimum Version | Required? |
|-------------|----------------|-----------|
| **Node.js** | ≥ 18.x | ✅ Yes |
| **npm** | ≥ 9.x | ✅ Yes |
| **VS Code** | Latest stable | ✅ Yes |
| **GitHub Copilot CLI** | Latest | ✅ Yes |
| **Atlassian API Token** | — | ✅ Yes |
| **Perplexity API Key** | — | ⚠️ Optional (enhances web research) |
| **OpenAI API Key** | — | ⚠️ Optional (fallback for web research) |

---

## Environment Setup

### Quick Setup (Recommended)

**macOS / Linux — make the script executable first, then run it:**
```bash
chmod +x scripts/setup-env.sh
source scripts/setup-env.sh
```

**Windows (PowerShell):**
```powershell
.\scripts\setup-env.ps1
```

> **Note (macOS/Linux):** The `chmod +x` step only needs to be done once. After that, you can run `source scripts/setup-env.sh` directly at any time.

The script will:
1. Ask you for each API key one by one (with clear instructions on how to get each one)
2. Save everything to a `.env` file (excluded from git — your keys stay private)
3. Load the variables into your current terminal session
4. Show a status summary

### Script Options

| Command | What it does |
|---------|-------------|
| `source scripts/setup-env.sh` | Interactive setup — saves keys to shell profile automatically |
| `source scripts/setup-env.sh --check` | Just show current status, don't change anything |

Windows equivalents: `.\scripts\setup-env.ps1`, `.\scripts\setup-env.ps1 -Check`

### Required Keys

| Key | Required? | What it's for | Where to get it |
|-----|-----------|---------------|-----------------|
| `ATLASSIAN_EMAIL` | ✅ Yes | Jira & Confluence username for MCP auth | Your Atlassian login email |
| `ATLASSIAN_API_TOKEN` | ✅ Yes | Connects to Jira & Confluence | [Atlassian API Tokens](https://id.atlassian.com/manage-profile/security/api-tokens) |
| `FIGMA_API_TOKEN` | ⚠️ Optional | Connects Designer agent to Figma | Figma → Settings → Security → Personal access tokens |
| `PERPLEXITY_API_KEY` | ⚠️ Optional | AI web research (best quality) | [Perplexity API](https://docs.perplexity.ai/) |
| `OPENAI_API_KEY` | ⚠️ Optional | Fallback web research | [OpenAI API Keys](https://platform.openai.com/api-keys) |

> **Tip:** Run `source scripts/setup-env.sh --check` at any time to see the current status of all keys.

### Verify Setup

After running the setup script, check everything is ready:

```bash
source scripts/setup-env.sh --check
```

You should see:
```
✅ ATLASSIAN_EMAIL: SET (xx chars)
✅ ATLASSIAN_API_TOKEN: SET (xxx chars)
══ ✅ Ready to go! ══
```

---

## MCP Server Configuration

The MCP servers are pre-configured in `.github/mcp.json`. The agent automatically syncs this to `.vscode/mcp.json` at session start (Check -1 in prerequisites) — **no manual setup needed**.

The agent will also:
- Install required dependencies like `jsdom` automatically (Check -0)
- Ask for your Jira username via chat and inject it into the config (Check 1)

> **Note:** If you need to customize MCP settings, edit `.github/mcp.json`. The agent will sync changes to VS Code on next session.

---

## Directory Structure

```
product-agents/
├── .github/
│   ├── agents/
│   │   ├── product-manager.agent.md   ← Product Manager agent policy
│   │   └── designer.agent.md          ← Designer agent policy
│   ├── skills/
│   │   ├── product-manager/
│   │   │   └── skills.md              ← PM persona & skills definition
│   │   └── designer/
│   │       ├── skills.md              ← Designer persona & skills
│   │       ├── tokens.md              ← Token architecture & schemas
│   │       ├── components.md          ← Component contracts & templates
│   │       ├── figma-sync.md          ← Figma MCP sync workflows
│   │       ├── accessibility.md       ← WCAG AA validation rules
│   │       └── cli-commands.md        ← CLI design commands
│   ├── mcp.json                       ← MCP server configuration
│   └── copilot-instructions.md        ← Global Copilot instructions
├── scripts/
│   ├── setup-env.sh                   ← Environment setup (macOS/Linux)
│   └── setup-env.ps1                  ← Environment setup (Windows)
├── .context/                          ← Board context & state (auto-managed)
│   ├── [BOARD_KEY].md                 ← Human-readable board context
│   └── [BOARD_KEY].state.json         ← Machine-readable session state
├── .env                               ← Your API keys (git-ignored)
├── PRD-*.md                           ← Generated PRD documents
└── README.md                          ← This file
```

### `.context/` Folder

The agent automatically creates and maintains context files for each Jira board you work with:

- **`[KEY].md`** — Board info, active epics, recent PRDs, stakeholders, BRD references, action items
- **`[KEY].state.json`** — Session state, handoff data, decisions, pending actions, competitive research

> ⚠️ Do not manually edit `.context/` files unless you know what you're doing — the agent validates them on load.

---

## Workflows

The agent follows a strict workflow chain. No step can be skipped.

```
┌─────────────────────────────────────────────┐
│         Session Start                        │
│  Prerequisite Check (9 checks)               │
│  ├─ Check 0: Environment variables           │
│  ├─ Check 1: Jira MCP connected              │
│  ├─ Check 2: Confluence MCP connected         │
│  ├─ Check 3: Credentials valid               │
│  ├─ Check 4: User identity confirmed          │
│  ├─ Check 5: Jira board selected             │
│  ├─ Check 6: Jira ID gate (Epic key/defer)   │
│  ├─ Check 7: Web research engine detected     │
│  └─ Check 8: Puppeteer/Chrome MCP ready       │
└────────────────┬────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────┐
│  Workflow 0 — BRD Reference Discovery        │
│  ├─ Step 1: Keyword extraction (5-15 kw)     │
│  ├─ Step 2: Jira cross-board search           │
│  ├─ Step 3: Confluence deep search            │
│  ├─ Step 4: Deep-read top references          │
│  ├─ Step 5: Present references to user        │
│  └─ Step 6: Save to .context files            │
│                                               │
│  🚧 Pre-PRD State Gate (11-point check)       │
└────────────────┬────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────┐
│  Workflow 0A — BRD Scope Validation           │
│  ├─ Success criteria (mandatory)              │
│  ├─ Target personas (mandatory)               │
│  ├─ Platform scope (mandatory)                │
│  ├─ User research data (optional, skippable)  │
│  ├─ Out-of-scope items                        │
│  ├─ Business context                          │
│  ├─ Approver names                            │
│  └─ Design artifacts                          │
└────────────────┬────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────┐
│  Workflow 0B — Web Research (OPTIONAL)        │
│  ├─ Only runs if user says "yes"              │
│  ├─ Perplexity → ChatGPT → web_search        │
│  └─ Puppeteer for competitor URL scraping     │
└────────────────┬────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────┐
│  Workflow 1 — Generate PRD                    │
│  ├─ Multi-BRD isolation check                 │
│  ├─ Pre-Workflow Gate (11-point)              │
│  ├─ Draft PRD using canonical template        │
│  ├─ Step 7a: Draft Review Gate ← USER MUST    │
│  │           type "approve"                   │
│  ├─ Step 8a: Confluence space selection        │
│  ├─ Step 8b: Parent page selection             │
│  ├─ Step 8c: Final publish confirmation        │
│  ├─ Step 9:  Jira Epic creation (mandatory)   │
│  │   ├─ 9b: Gather fields from user           │
│  │   ├─ 9c: Fetch board metadata              │
│  │   ├─ 9d: Create Epic (user types "create") │
│  │   ├─ 9e: Link Confluence to Epic           │
│  │   └─ 9f: Update state file                 │
│  └─ Steps 10-11: State update & summary       │
└─────────────────────────────────────────────┘
```

### Workflow 2 — Jira Readiness Check

Independently of PRD generation, you can ask the agent to evaluate Jira tickets against a **10-point readiness rubric**:

| Score | Verdict |
|-------|---------|
| **8–10 ✅** | Ready to share with tech team |
| **5–7 ⚠️** | Needs minor updates (specific gaps listed) |
| **0–4 ❌** | Not ready — significant rework required |

---

## How to Use

### Starting a Session

Invoke the agent by tagging its policy file:

```
@.github/agents/product-manager.agent.md [your request]
```

The agent will automatically run prerequisite checks before doing anything.

### Creating a PRD from a BRD

```
@.github/agents/product-manager.agent.md As a BRD, I want to develop [feature description]
```

Or provide a longer BRD:

```
@.github/agents/product-manager.agent.md Here is my BRD:

Feature: [Name]
Problem: [What problem are we solving]
Users: [Who is this for]
Success: [How we measure success]
Platform: [Web/App/Both]
```

> **Tip:** The more detail you provide in the BRD, the fewer questions the agent needs to ask.

### Checking Jira Ticket Readiness

```
@.github/agents/product-manager.agent.md Check if ENG-1234 is ready for tech team
```

### Requesting Web Research

The agent will ask if you want web research after scope validation. You can also request it explicitly:

```
@.github/agents/product-manager.agent.md Research how competitors handle [feature] — check [URL1] and [URL2]
```

---

## Enforcement Rules for Users

These rules are enforced by the agent and **cannot be overridden by user instruction**.

### What You Must Do

| Rule | Why |
|------|-----|
| **Provide at least the BRD text/description** | The agent cannot generate a PRD without understanding the feature |
| **Select a Jira board** when prompted | Required for cross-referencing existing tickets |
| **Confirm scope** (personas, platforms, success criteria) | Agent will block PRD drafting until mandatory scope is confirmed |
| **Type "approve"** to publish PRD to Confluence | The exact word "approve" is required — "ok", "yes", "looks good" will NOT trigger publish |
| **Type "create"** to create a Jira Epic | Explicit confirmation required before any Jira write operation |
| **Type "yes"** for final Confluence publish confirmation | Last gate before the API call |
| **Select a Confluence space** for each PRD | Even if you published a previous PRD to the same space, you must re-select |

### What the Agent Will Never Do (Even if Asked)

| Policy | Description |
|--------|-------------|
| **No data fabrication** | Will never invent Jira tickets, Confluence pages, or metrics |
| **No auto-publish** | Will never publish to Confluence without your explicit "approve" |
| **No auto-create Jira** | Will never create Jira tickets without your explicit "create" |
| **No code/SQL generation** | PM agent refuses technical implementation work |
| **No story point estimates** | Refuses sprint capacity or delivery timeline estimates |
| **No self-approval** | PRD status stays "Draft" until you confirm approver sign-off |
| **No scope assumptions** | Will not add platforms, sites, or personas you didn't confirm |
| **No cross-board leaks** | Will not mix context from different Jira boards |
| **No secret exposure** | Will never include internal data in web search queries |

### Multi-BRD Sessions

If you provide a second BRD in the same session:
- The agent **resets all state** — scope, metrics, approval, and Confluence space from the first BRD do NOT carry over
- You will go through the full workflow again (Workflow 0 → 0A → 0B → 1)
- Each PRD is treated as completely independent

---

## Troubleshooting

### "Check 0 FAILED — ATLASSIAN_API_TOKEN is not set"

Run the setup script to configure it:

```bash
source scripts/setup-env.sh
```

Then restart the Copilot CLI session.

### "Check 8 FAILED — Puppeteer MCP not responding"

```bash
npm install -g @modelcontextprotocol/server-puppeteer
```

Ensure `.github/mcp.json` has the puppeteer server configured.

### "No Confluence spaces accessible"

- Verify your Atlassian API token has Confluence read/write permissions
- Check that `CONFLUENCE_URL` in `mcp.json` points to `https://htmedia.atlassian.net`

### Agent Skips Steps or Assumes Values

The policy is designed to prevent this, but if it happens:
- Say: *"Please restart the workflow from Workflow 0"*
- Or: *"Run the prerequisite checks again"*
- Report the issue — the policy will be strengthened to prevent recurrence

### State Files Corrupted

If `.context/[KEY].state.json` becomes corrupted:
- The agent will detect it and ask whether to **reset** (create fresh) or **repair** (attempt to fix)
- You can also manually delete the file — the agent will recreate it on next board selection

---

## Web Research Engine Priority

The agent auto-selects the best available research engine:

| Priority | Engine | Requires | Quality |
|----------|--------|----------|---------|
| 1st | **Perplexity** | `PERPLEXITY_API_KEY` | Best — real-time web with citations |
| 2nd | **ChatGPT** | `OPENAI_API_KEY` | Good — broad knowledge |
| 3rd | **Built-in web_search** | Nothing | Basic — always available |

Web research only runs when you explicitly approve it (Workflow 0B). The agent will never search the web without asking first.

---

## Output Artifacts

After a complete PRD workflow, you'll have:

| Artifact | Location |
|----------|----------|
| **PRD (local)** | `PRD-[ID]-v1.0.md` in workspace root |
| **PRD (Confluence)** | Published page with URL provided |
| **Jira Epic** | Created in selected board with PRD linked |
| **Board context** | `.context/[KEY].md` |
| **Session state** | `.context/[KEY].state.json` |

---

## Support

- **Agent policies:** `.github/agents/product-manager.agent.md`, `.github/agents/designer.agent.md`
- **Skills:** `.github/skills/product-manager/`, `.github/skills/designer/`
- **MCP config:** `.github/mcp.json`
- **Setup scripts:** `scripts/setup-env.sh` (macOS/Linux), `scripts/setup-env.ps1` (Windows)

To update the agent's behaviour, edit the policy file and describe the change to Copilot CLI.
