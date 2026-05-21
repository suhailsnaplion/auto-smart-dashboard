# designer — CLI Design Commands

## Overview

The designer agent responds to CLI-style commands for rapid design system operations. These commands trigger the full pipeline: tokens → Figma → React → Storybook → version bump.

---

## Commands

### `design:create <component>`

Creates a new component end-to-end.

**Pipeline:**

1. Check if component already exists in `state.json` inventory.
2. Generate required tokens (if missing) and update token files.
3. Create Figma component set via MCP with all variants.
4. Generate React component with TypeScript types.
5. Generate Storybook stories.
6. Generate usage example in a markdown snippet.
7. Update `state.json` component inventory.
8. Bump `version.json` (minor version).
9. Output summary.

**Example:**
```
design:create Tooltip
```

**Output:**
```
✅ Component Created: Tooltip

Files generated:
  - /design-system/components/Tooltip/Tooltip.tsx
  - /design-system/components/Tooltip/Tooltip.stories.tsx
  - /design-system/components/Tooltip/Tooltip.types.ts
  - /design-system/components/Tooltip/index.ts

Figma:
  - Component set "DS/Atoms/Tooltip" created on page 02 Components
  - Variants: top, right, bottom, left × sm, md

Version: 1.2.0 → 1.3.0 (minor bump)

Next step: Review Tooltip in Storybook and verify Figma parity.
```

---

### `design:page <name>`

Creates a new page/section in the Figma file.

**Pipeline:**

1. Validate page name against naming convention.
2. Create page in Figma via MCP.
3. Set up grid system and spacing guides.
4. Output confirmation.

**Example:**
```
design:page "05 Documentation"
```

---

### `design:layout <description>`

Generates a full layout from a natural language description.

**Pipeline:**

1. Parse the description to identify layout type, sections, and components needed.
2. Select existing tokens for spacing, colors, typography.
3. Identify which existing components to use (from `state.json` inventory).
4. Create missing components if needed (triggers `design:create` sub-pipeline).
5. Build Figma layout on page 04 Templates:
   - Auto Layout frames with semantic spacing.
   - 12-column grid system.
   - Responsive constraints (Desktop 1440px, Tablet 768px, Mobile 375px).
6. Generate React page component structure.
7. Update `state.json`.
8. Bump `version.json` (minor).
9. Output summary with component dependency tree.

**Example:**
```
design:layout "Dashboard with sidebar navigation, header with user avatar, main content area with 3 stat cards and a data table"
```

**Output:**
```
✅ Layout Created: Dashboard

Structure:
  ├── Navbar (existing)
  ├── Sidebar (created)
  │   ├── NavItem × 6 (existing)
  │   └── UserAvatar (created)
  ├── Main Content
  │   ├── StatCard × 3 (existing: Card variant)
  │   └── DataTable (created)

Files generated:
  - /design-system/components/Sidebar/...
  - /design-system/components/DataTable/...
  - /design-system/templates/DashboardLayout.tsx

Figma:
  - Frame "Dashboard" created on page 04 Templates
  - Auto Layout: horizontal (sidebar + main), 24px gap

Version: 1.3.0 → 1.4.0

Next step: Populate DataTable with sample data and review responsive breakpoints.
```

---

### `design:sync`

Forces a full token-to-Figma synchronization.

**Pipeline:**

1. Read all token JSON files.
2. Read all Figma styles via MCP.
3. Compute diff.
4. Apply changes to Figma.
5. Update `state.json` sync status.
6. Output diff report.

---

### `design:status`

Prints current design system status from `state.json`.

**Output:**
```
📊 Design System Status

Token Version:  1.4.0
Components:     12 (6 atoms, 4 molecules, 2 organisms)
Themes:         light ✅, dark ⚠️ (partial)
Figma Sync:     synced (last: 2026-02-27T05:30:00Z)
Last Modified:  2026-02-27T05:30:00Z
```

---

### `design:audit`

Runs a full design system audit.

**Pipeline:**

1. Token validation — check all JSON schemas.
2. Naming convention check — all styles follow `DS/{Category}/{Name}`.
3. Duplicate detection — no duplicate Figma styles.
4. Parity check — every Figma component has a React counterpart.
5. Accessibility check — all color combinations meet WCAG AA.
6. Version integrity — `version.json` matches `state.json`.
7. Output structured audit report.

---

## Command Parsing Rules

- Commands are case-insensitive.
- Component names are PascalCase.
- Page names are quoted strings.
- Layout descriptions are quoted natural language strings.
- Unknown commands → print help with available commands.
