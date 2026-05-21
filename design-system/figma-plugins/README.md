# Figma Plugin Scripts — ePaper Design System

These three scripts publish the entire ePaper design system and screens to Figma.
Run them **in order** using Figma's built-in plugin console.

---

## How to Run in Figma

1. Open your Figma file: https://www.figma.com/design/PkTXh3grruKG0jWJyTjMvj/Untitled
2. In Figma menu: **Plugins → Development → Open Console**
   (or press `Cmd+Opt+I` on Mac)
3. In the console, click **"Run script"**
4. Paste the contents of each file, then click **Run**

---

## Step 1 — Design System (`01-design-system.js`)

**What it creates:**
- 7 Figma pages: `01 Foundations` → `07 Flows — ePaper`
- 28 colour styles (`DS/Brand/*`, `DS/Semantic/*`, `DS/Neutral/*`, `DS/Text/*`, `DS/Surface/*`)
- 15 text styles (`DS/Heading/H1–H6`, `DS/Body/*`, `DS/UI/*`, `DS/Hindi/*`)
- 6 elevation/shadow styles (`DS/Elevation/0–5`)
- Foundations page with colour swatches, type specimens, and shadow cards

**Run time:** ~10–15 seconds

---

## Step 2 — Wireframes (`02-wireframes.js`)

**What it creates:**
- 36 wireframe frames (12 screens × 3 breakpoints: Desktop/Tablet/Mobile)
- All frames on page `06 Wireframes — ePaper`
- Structural layout only — no colour, placeholder blocks with component labels
- Accessibility annotations (focus order, ARIA roles)

**Screens wireframed:**
| # | Screen | Breakpoints |
|---|--------|-------------|
| 01 | Splash / Entry | Desktop · Tablet · Mobile |
| 02 | ePaper Reader Main | Desktop · Tablet · Mobile |
| 03 | Edition Selector | Desktop · Tablet · Mobile |
| 04 | Date Picker / Archive | Desktop · Tablet · Mobile |
| 05 | Hamburger Menu | Desktop · Tablet · Mobile |
| 06 | Login / SSO | Desktop · Tablet · Mobile |
| 07 | User Profile | Desktop · Tablet · Mobile |
| 08 | Paywall Modal | Desktop · Tablet · Mobile |
| 09 | Subscription Plans | Desktop · Tablet · Mobile |
| 10 | Clip & Share | Desktop · Tablet · Mobile |
| 11 | Download Manager | Desktop · Tablet · Mobile |
| 12 | Thumbnail Navigator | Desktop · Tablet · Mobile |

**Run time:** ~20–30 seconds

---

## Step 3 — High Fidelity (`03-hifi.js`)

**What it creates:**
- 36 HiFi frames on page `05 Screens — ePaper`
- Full design system tokens applied (colours, typography, spacing, elevation)
- Custom-built screens for: Splash, Reader Main, Login, Paywall
- Generic token-applied layouts for remaining screens
- All frames use `DS/*` styles from Step 1

**Run time:** ~30–45 seconds

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| "Font not found" warning | Noto Sans Devanagari may not be loaded — script will skip and warn |
| Script runs but no page created | Check console for errors; ensure you're in the correct Figma file |
| Styles already exist message | Safe to ignore — script skips duplicates |
| "Cannot read property of null" | Run 01-design-system.js first before running 02 or 03 |

---

## File → Figma URL Mapping

| Local file | Figma page |
|------------|-----------|
| `design-system/tokens/colors.json` | `01 Foundations` — Colour Swatches |
| `design-system/tokens/typography.json` | `01 Foundations` — Type Specimens |
| `design-system/tokens/elevation.json` | `01 Foundations` — Elevation Scale |
| `design-system/screens/epaper-wireframe-specs.md` | `06 Wireframes — ePaper` |
| `design-system/flows/user-flow.json` | `07 Flows — ePaper` |
