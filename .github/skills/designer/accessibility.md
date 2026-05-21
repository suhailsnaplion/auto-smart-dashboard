# designer — Accessibility Validation

## Standard

All design system components must meet **WCAG 2.1 Level AA** compliance as the minimum bar. Level AAA is recommended where feasible.

---

## Contrast Requirements

| Element | Minimum Ratio | Standard |
|---------|---------------|----------|
| Normal text (< 18px or < 14px bold) | 4.5:1 | WCAG AA |
| Large text (≥ 18px or ≥ 14px bold) | 3:1 | WCAG AA |
| UI components & graphical objects | 3:1 | WCAG AA |
| Focus indicators | 3:1 | WCAG AA |

### Contrast Validation Process

For every color token combination used in components:

1. Extract foreground and background color values.
2. Calculate contrast ratio using relative luminance formula.
3. Compare against the required ratio for the element type.
4. **Pass** → approve the combination.
5. **Fail** → flag the combination and suggest an accessible alternative.

### Relative Luminance Formula

```
L = 0.2126 * R + 0.7152 * G + 0.0722 * B

Where R, G, B are linearized from sRGB:
  if C_srgb <= 0.03928: C_linear = C_srgb / 12.92
  else: C_linear = ((C_srgb + 0.055) / 1.055) ^ 2.4

Contrast Ratio = (L_lighter + 0.05) / (L_darker + 0.05)
```

---

## Interactive Component Requirements

Every interactive component must implement:

### Keyboard Support
| Component | Required Keys |
|-----------|--------------|
| Button | `Enter`, `Space` to activate |
| Input | Standard text input behavior |
| Modal | `Escape` to close, focus trap inside |
| Navbar | Arrow keys for navigation, `Enter` to select |
| Card (clickable) | `Enter` to activate |
| Badge | Not interactive — no keyboard requirements |

### Focus Management
- All interactive elements must have a **visible focus indicator**.
- Focus indicator must have **3:1 contrast ratio** against adjacent colors.
- Focus order must follow logical reading order (left-to-right, top-to-bottom).
- Modals must trap focus — `Tab` cycles within the modal, not the page behind.

### ARIA Requirements
| Component | Required ARIA |
|-----------|---------------|
| Button | `role="button"` (native), `aria-disabled`, `aria-busy` (loading) |
| Input | `aria-label` or associated `<label>`, `aria-invalid`, `aria-describedby` (error) |
| Modal | `role="dialog"`, `aria-modal="true"`, `aria-labelledby` |
| Navbar | `role="navigation"`, `aria-label` |
| Badge | `role="status"` if dynamic |

---

## Color Independence

- Information must **never** be conveyed by color alone.
- Use icons, text labels, or patterns as secondary indicators.
- Example: error state uses red color **plus** an error icon **plus** "Error" text.

---

## Motion & Animation

- All animations must respect `prefers-reduced-motion` media query.
- Loading spinners must have an accessible text alternative (`aria-label="Loading"`).
- No flashing content faster than 3 times per second.

---

## Validation Checklist

Before approving any component, verify:

- [ ] Text contrast ≥ 4.5:1 (normal) or ≥ 3:1 (large)
- [ ] UI element contrast ≥ 3:1
- [ ] Focus indicator visible and ≥ 3:1 contrast
- [ ] Keyboard operable (all interactive elements)
- [ ] ARIA attributes present and correct
- [ ] Focus order is logical
- [ ] Color is not the sole information carrier
- [ ] Animations respect `prefers-reduced-motion`
- [ ] Touch targets ≥ 44x44px on mobile

---

## Accessibility Testing Tools

The agent should recommend and use:

| Tool | Purpose |
|------|---------|
| **axe-core** | Automated accessibility testing in components |
| **Storybook a11y addon** | Real-time accessibility auditing in Storybook |
| **Figma A11y plugin** | Contrast and focus order checks in Figma |
| **Lighthouse** | Full-page accessibility audit |
