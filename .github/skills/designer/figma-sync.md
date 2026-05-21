# designer — Figma MCP Sync Workflows

## MCP Connection

The designer agent connects to Figma Desktop via a local MCP server. All Figma operations are performed through MCP tool calls — never manual UI interaction.

---

## Figma File Organization

When initializing or organizing a Figma file, enforce this page structure:

| Page | Contents |
|------|----------|
| **01 Foundations** | Color styles, typography styles, effect styles, spacing references, grid systems |
| **02 Components** | All component sets organized by Atomic Design level |
| **03 Patterns** | Reusable UI patterns (forms, navigation, data display) |
| **04 Templates** | Full page layouts and responsive breakpoint frames |

---

## Workflow: Create Figma Foundations

When initializing a design system, create foundations in this order:

### Step 1 — Color Styles
For each semantic color token, create a Figma color style:
- Name: `DS/Color/{semantic-name}` (e.g. `DS/Color/Primary`, `DS/Color/Background`)
- Value: resolved hex from token JSON
- Create both light and dark theme variants

### Step 2 — Text Styles
For each typography combination, create a Figma text style:
- Name: `DS/Typography/{name}` (e.g. `DS/Typography/Heading-1`, `DS/Typography/Body`)
- Properties: font family, size, weight, line height from tokens

### Step 3 — Effect Styles
For each elevation token, create a Figma effect style:
- Name: `DS/Elevation/{level}` (e.g. `DS/Elevation/sm`, `DS/Elevation/lg`)
- Properties: drop shadow values from tokens

---

## Workflow: Sync Tokens → Figma

When tokens are updated, sync changes to Figma:

1. **Read current Figma styles** via `figma/get_local_styles`.
2. **Compare** against token JSON files.
3. **Identify changes:**
   - New tokens → create new Figma style
   - Modified tokens → update existing Figma style
   - Removed tokens → flag for manual review (never auto-delete)
4. **Apply updates** via `figma/update_style`.
5. **Verify** by re-reading styles and comparing.
6. **Update `state.json`** with sync timestamp and status.

### Sync Status Values

| Status | Meaning |
|--------|---------|
| `synced` | All tokens match Figma styles |
| `pending` | Token changes detected, not yet pushed to Figma |
| `partial` | Some tokens synced, some failed |
| `not_synced` | Initial state — no sync has been performed |

---

## Workflow: Create Figma Component

When creating a new component in Figma:

1. **Check for duplicates** — search existing component sets via MCP.
2. **Create component set** with all variants:
   - Use Auto Layout on every frame.
   - Apply semantic token styles (not raw values).
   - Set proper constraints and resizing behavior.
3. **Name the component** using convention: `DS/{AtomicLevel}/{ComponentName}`.
4. **Add component description** documenting:
   - Purpose
   - Available variants
   - Usage guidelines
5. **Place on correct page** (02 Components, organized by atomic level).

---

## Workflow: Update Figma on Token Change

Automatic sync triggered when any token file is modified:

```
Token JSON modified
  → Detect changed values
  → Find affected Figma styles
  → Update style values via MCP
  → Find components using those styles
  → Verify component appearance
  → Update state.json
  → Bump version (patch)
```

---

## Workflow: Layout Generation from Prompt

When user requests a layout (e.g. "Create dashboard layout"):

1. **Parse the request** — identify layout type, sections, and content areas.
2. **Select existing tokens** — spacing, colors, typography.
3. **Create Figma frame** on page 04 Templates:
   - Use Auto Layout with proper spacing tokens.
   - Apply grid system (12-column, 8pt gutter).
   - Set responsive constraints.
4. **Populate with component instances** from existing component sets.
5. **Generate matching React page structure** using token classes.

---

## MCP Error Handling

| Error | Action |
|-------|--------|
| MCP connection refused | ❌ STOP — instruct user to start Figma Desktop and MCP server |
| Style not found | Create the style if it should exist; report if unexpected |
| Duplicate style name | Skip creation, log warning, use existing style |
| Rate limit | Wait and retry with exponential backoff (max 3 retries) |
| File access denied | ❌ STOP — instruct user to check Figma file permissions |
