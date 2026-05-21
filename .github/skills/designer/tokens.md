# designer — Token Architecture

## Token Hierarchy

Design tokens follow a three-tier semantic architecture:

```
Primitive Tokens  →  Semantic Tokens  →  Component Tokens
(raw values)         (contextual meaning)  (component-specific)
```

### Example

```
Primitive:   color.blue.500 = #3B82F6
Semantic:    color.primary = {color.blue.500}
Component:   button.primary.background = {color.primary}
```

---

## Token Files

All tokens are stored under `/design-system/tokens/`:

| File | Contents |
|------|----------|
| `colors.json` | Primitive + semantic color tokens for light and dark themes |
| `spacing.json` | 8pt grid spacing scale |
| `typography.json` | Font families, sizes, weights, line heights |
| `radius.json` | Border radius scale |
| `elevation.json` | Box shadow / elevation levels |

---

## Token Schema — colors.json

```json
{
  "$schema": "design-token",
  "version": "1.0.0",
  "primitive": {
    "color": {
      "blue": {
        "50": { "value": "#EFF6FF" },
        "100": { "value": "#DBEAFE" },
        "500": { "value": "#3B82F6" },
        "600": { "value": "#2563EB" },
        "700": { "value": "#1D4ED8" },
        "900": { "value": "#1E3A5F" }
      },
      "gray": {
        "50": { "value": "#F9FAFB" },
        "100": { "value": "#F3F4F6" },
        "200": { "value": "#E5E7EB" },
        "500": { "value": "#6B7280" },
        "700": { "value": "#374151" },
        "800": { "value": "#1F2937" },
        "900": { "value": "#111827" }
      },
      "white": { "value": "#FFFFFF" },
      "black": { "value": "#000000" }
    }
  },
  "semantic": {
    "light": {
      "color": {
        "primary": { "value": "{primitive.color.blue.600}" },
        "primary-hover": { "value": "{primitive.color.blue.700}" },
        "background": { "value": "{primitive.color.white}" },
        "surface": { "value": "{primitive.color.gray.50}" },
        "text-primary": { "value": "{primitive.color.gray.900}" },
        "text-secondary": { "value": "{primitive.color.gray.500}" },
        "border": { "value": "{primitive.color.gray.200}" }
      }
    },
    "dark": {
      "color": {
        "primary": { "value": "{primitive.color.blue.500}" },
        "primary-hover": { "value": "{primitive.color.blue.600}" },
        "background": { "value": "{primitive.color.gray.900}" },
        "surface": { "value": "{primitive.color.gray.800}" },
        "text-primary": { "value": "{primitive.color.gray.50}" },
        "text-secondary": { "value": "{primitive.color.gray.500}" },
        "border": { "value": "{primitive.color.gray.700}" }
      }
    }
  }
}
```

---

## Token Schema — spacing.json

All spacing values must be multiples of 8 (8pt grid system):

```json
{
  "$schema": "design-token",
  "version": "1.0.0",
  "spacing": {
    "none": { "value": "0px" },
    "xxs": { "value": "4px" },
    "xs": { "value": "8px" },
    "sm": { "value": "16px" },
    "md": { "value": "24px" },
    "lg": { "value": "32px" },
    "xl": { "value": "40px" },
    "2xl": { "value": "48px" },
    "3xl": { "value": "64px" },
    "4xl": { "value": "80px" }
  }
}
```

> **Note:** `xxs` (4px) is the only exception to the 8pt rule — used for micro-adjustments like icon padding.

---

## Token Schema — typography.json

```json
{
  "$schema": "design-token",
  "version": "1.0.0",
  "typography": {
    "fontFamily": {
      "sans": { "value": "Inter, system-ui, -apple-system, sans-serif" },
      "mono": { "value": "JetBrains Mono, Fira Code, monospace" }
    },
    "fontSize": {
      "xs": { "value": "12px" },
      "sm": { "value": "14px" },
      "base": { "value": "16px" },
      "lg": { "value": "18px" },
      "xl": { "value": "20px" },
      "2xl": { "value": "24px" },
      "3xl": { "value": "30px" },
      "4xl": { "value": "36px" }
    },
    "fontWeight": {
      "regular": { "value": "400" },
      "medium": { "value": "500" },
      "semibold": { "value": "600" },
      "bold": { "value": "700" }
    },
    "lineHeight": {
      "tight": { "value": "1.25" },
      "normal": { "value": "1.5" },
      "relaxed": { "value": "1.75" }
    }
  }
}
```

---

## Token Schema — radius.json

```json
{
  "$schema": "design-token",
  "version": "1.0.0",
  "radius": {
    "none": { "value": "0px" },
    "sm": { "value": "4px" },
    "md": { "value": "8px" },
    "lg": { "value": "12px" },
    "xl": { "value": "16px" },
    "full": { "value": "9999px" }
  }
}
```

---

## Token Schema — elevation.json

```json
{
  "$schema": "design-token",
  "version": "1.0.0",
  "elevation": {
    "none": { "value": "none" },
    "sm": { "value": "0 1px 2px 0 rgba(0, 0, 0, 0.05)" },
    "md": { "value": "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)" },
    "lg": { "value": "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)" },
    "xl": { "value": "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)" }
  }
}
```

---

## Token Diff Detection

When tokens are modified, the agent must:

1. Compare current tokens against `state.json` → `tokenVersion`.
2. Identify added, removed, or changed tokens.
3. Report diff summary before applying changes.
4. Update Figma styles via MCP for changed tokens.
5. Update React/Tailwind config for changed tokens.
6. Bump `version.json` (patch for fixes, minor for additions, major for breaking changes).
7. Update `state.json` with new version and timestamp.

---

## Multi-Brand Theming

Tokens support brand overrides via a layered architecture:

```
base/colors.json          ← shared primitives
brands/brand-a/colors.json  ← brand A overrides
brands/brand-b/colors.json  ← brand B overrides
```

The agent resolves tokens by merging: `base → brand override → theme (light/dark)`.
