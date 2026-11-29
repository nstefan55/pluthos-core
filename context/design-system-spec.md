# Pluthos Core Design System Spec

## 1. Overview

**Purpose:** Single source of truth for UI decisions. Covers tokens, typography, components, and
surface patterns.

**Pluthos design references (follow these for any UI work):**
- Brand direction: https://claude.ai/artifact/JBo9JpaC9VVdZ8Rdc6gw2g
- App UI design (screens and layout): https://claude.ai/artifact/7jf7dTtyPJYMnyK9jeoPU2
- Apple HIG reference material: `context/design/apple-design/` (start with `SKILL.md` and
  `references/hig-lookup.md`)

> The token tables below are still the template's placeholders. Replace them with the values from
> the brand direction above when UI work starts.

**Scope:** {{MVP only. Dark mode excluded.}}

**Surfaces:** {{list each distinct chrome — e.g. an admin dashboard and a public flow are two
different design problems and should be named separately here}}

**Design principle:** {{one sentence — the thing every UI decision should serve}}

> The palette below is a **neutral placeholder**. Replace the hex values with your brand's, keep
> the token *names*. Naming colours by role (`brand-700`, `neutral-200`) rather than by appearance
> (`blue`, `light-grey`) is what lets a rebrand be a find-and-replace in one file.

---

## 2. Foundation — Color

### Brand

| Token | Hex | Use |
|-------|-----|-----|
| `brand-900` | `#1E3A5F` | Darkest — sidebar bg, brand header |
| `brand-700` | `#1D4ED8` | Primary — buttons, links, focus rings |
| `brand-600` | `#2563EB` | Hover state on primary |
| `brand-500` | `#3B82F6` | Accent, active state |
| `brand-100` | `#DBEAFE` | Selected states, highlighted rows |
| `brand-50`  | `#EFF6FF` | Subtle tints, info backgrounds |

### Neutral

| Token | Hex | Use |
|-------|-----|-----|
| `neutral-950` | `#0A0A0A` | Body text |
| `neutral-800` | `#1F2937` | Headings |
| `neutral-600` | `#4B5563` | Secondary text, labels |
| `neutral-400` | `#9CA3AF` | Placeholder, disabled — **never real content** (2.9:1, fails AA) |
| `neutral-200` | `#E5E7EB` | Borders, dividers |
| `neutral-100` | `#F3F4F6` | Input backgrounds, table row alt |
| `neutral-50`  | `#F9FAFB` | Page background |
| `white`       | `#FFFFFF` | Card surfaces, modal backgrounds |

### Semantic

| Token | Hex | Token | Hex |
|-------|-----|-------|-----|
| `success-700` | `#15803D` | `error-700` | `#B91C1C` |
| `success-500` | `#22C55E` | `error-500` | `#EF4444` |
| `success-50`  | `#F0FDF4` | `error-50`  | `#FEF2F2` |
| `warning-700` | `#B45309` | `info-500`  | `#06B6D4` |
| `warning-500` | `#F59E0B` | `info-50`   | `#ECFEFF` |
| `warning-50`  | `#FFFBEB` | | |

### Domain status colors

{{If your product has a lifecycle — order states, ticket stages, subscription states — give each one
a token here. Defining them once is what keeps a badge, a chart segment and a progress bar showing
the same colour for the same state.}}

| State | Token | Hex |
|-------|-------|-----|
|       |       |     |

---

## 3. Foundation — Typography

```css
--font-heading: {{'Poppins'}}, system-ui, sans-serif;
--font-body:    {{'Noto Sans'}}, system-ui, sans-serif;
--font-mono:    {{'Roboto Mono'}}, ui-monospace, monospace;
```

| Token | Size | Weight | Line Height | Use |
|-------|------|--------|-------------|-----|
| `display` | 36px | 700 | 1.2 | Hero |
| `h1` | 30px | 700 | 1.25 | Page headers |
| `h2` | 24px | 600 | 1.3 | Section headers, modal titles |
| `h3` | 20px | 600 | 1.35 | Card titles |
| `h4` | 16px | 600 | 1.4 | Sub-headers, table column headers |
| `body-lg` | 18px | 400 | 1.6 | Lead text |
| `body` | 16px | 400 | 1.6 | Default body, form labels |
| `body-sm` | 14px | 400 | 1.5 | Secondary text, helper text |
| `caption` | 12px | 400 | 1.5 | Metadata, timestamps |
| `mono` | 14px | 400 | 1.5 | Hashes, codes |

---

## 4. Foundation — Spacing

Base unit: **4px**. `space-1` 4px · `space-2` 8px · `space-3` 12px · `space-4` 16px ·
`space-5` 20px · `space-6` 24px · `space-8` 32px · `space-10` 40px · `space-12` 48px · `space-16` 64px

## 5. Foundation — Border Radius

`radius-sm` 4px (badges) · `radius-md` 8px (inputs, buttons) · `radius-lg` 12px (cards, modals) ·
`radius-xl` 16px · `radius-full` 9999px (pills, avatars)

## 6. Foundation — Elevation

| Token | Value |
|-------|-------|
| `shadow-xs` | `0 1px 2px rgba(0,0,0,0.05)` |
| `shadow-sm` | `0 1px 3px rgba(0,0,0,0.10), 0 1px 2px rgba(0,0,0,0.06)` |
| `shadow-md` | `0 4px 6px rgba(0,0,0,0.07), 0 2px 4px rgba(0,0,0,0.06)` |
| `shadow-lg` | `0 10px 15px rgba(0,0,0,0.10), 0 4px 6px rgba(0,0,0,0.05)` |
| `shadow-focus` | `0 0 0 3px rgba(29,78,216,0.30)` |

---

## 7. Components

Document each component as: variants table, sizes table, states, rules. Add components as you
build them — an entry for a component that does not exist yet is a promise, not a spec.

Start with: Button · Input · Select · Checkbox · Radio · Card · Badge · Alert · Toast · Modal ·
Table · whatever your product's signature interaction is.

### 7.1 Button

| Variant | Background | Text | Border | Hover |
|---------|-----------|------|--------|-------|
| Primary | `brand-700` | white | — | `brand-600` |
| Secondary | white | `brand-700` | `brand-700` 1.5px | `brand-50` |
| Ghost | transparent | `neutral-600` | — | `neutral-100` |
| Danger | `error-700` | white | — | `error-500` |

| Size | Height | Padding H | Font |
|------|--------|-----------|------|
| sm | 32px | 12px | `body-sm` |
| md | 40px | 16px | `body` |
| lg | 48px | 24px | `body` semibold |

**States:** default → hover → active (scale 0.98) → disabled (opacity 0.4) → loading (spinner
replaces label, dimensions preserved).

---

## 8. Surface Patterns

One subsection per chrome. Sketch the layout in ASCII, give the fixed dimensions, and state what
each surface must NOT contain — a public surface that must never show admin chrome is a rule worth
writing down once rather than rediscovering per page.

---

## 9. Theme Configuration

{{Where the tokens physically live — for Tailwind v4, the `@theme` block in `globals.css`. State
it explicitly and state the anti-rule: no JS config file.}}

---

## 10. Accessibility (WCAG AA)

### Contrast

| Combination | Ratio | Pass |
|-------------|-------|------|
| `neutral-950` on white | 19.4:1 | ✅ AAA |
| `neutral-800` on white | 12.6:1 | ✅ AAA |
| `neutral-600` on white | 5.9:1 | ✅ AA |
| white on `brand-700` | 5.1:1 | ✅ AA |
| `neutral-400` on white | 2.9:1 | ⚠️ placeholder only — never real content |

### Rules

- All interactive elements have visible focus states; never `outline: none` without a replacement
- Minimum touch target 44×44px (WCAG 2.5.5)
- Form errors: always icon + text, never colour alone
- `aria-invalid` + `aria-describedby` wired on all form fields
- Modals: focus trap + return focus to trigger on close
- **Never `aria-disabled` on a control whose purpose is to explain why it is unavailable.** It
  announces the control as dead, so a screen-reader user never hears the explanation. Hide the
  depiction (`aria-hidden` on the drawn widget), keep the text.
- A colour is never the only carrier of information — a coloured pill needs an `sr-only` word
