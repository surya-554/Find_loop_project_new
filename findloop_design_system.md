---
name: "FindLoop — Warm Editorial Sage"
description: "A light-only, editorial SaaS design system combining muted sage green, warm beige, soft ivory, and charcoal with restrained muted burgundy detailing."
---

## Overview

FindLoop ("Lost something? Let's bring it back.") is a smart lost and found management platform designed to feel calm, trustworthy, and quietly sophisticated. Rather than looking like a generic utility dashboard or a bright consumer app, FindLoop pairs an editorial serif-and-sans typographic voice with a grounded, botanical palette of muted sage green, warm beige, soft ivory, and pure white surfaces.

The interface is **light-themed only**—never dark mode—and relies on generous whitespace, thin borders, soft ambient shadows, and crisp visual hierarchy to make reporting, browsing, matching, and claiming lost items effortless.

## Colors

The palette is strictly anchored in muted sage green, warm sage green, warm beige, soft ivory, pure white, charcoal, and subtle muted burgundy.

- **Primary (Muted Sage Green):** Core brand actions, primary buttons, and active navigation indicators.
- **Secondary (Warm Sage Green):** Selected states, subtle badges, and supportive accents.
- **Surfaces (Soft Ivory & Warm Beige):** Soft Ivory (`#FBF9F4`) forms the main page canvas; Warm Beige (`#F5F3EE` / `#F0EEE9`) defines the sidebar, subtle containers, and table headers; Pure White (`#FFFFFF`) elevates primary cards and forms.
- **Text (Charcoal):** Deep charcoal (`#1B1C19`) for primary copy and `#434843` for secondary metadata.
- **Tertiary (Muted Burgundy):** Reserved **strictly** for very subtle outlines, thin 1px decorative borders, small status dots, and occasional understated highlights. Burgundy must never dominate the interface.

```yaml
colors:
  primary: "#425547"
  on-primary: "#FFFFFF"
  primary-container: "#5A6D5E"
  on-primary-container: "#FFFFFF"
  secondary: "#526350"
  on-secondary: "#FFFFFF"
  secondary-container: "#D5E8D0"
  on-secondary-container: "#253424"
  tertiary: "#774046"
  on-tertiary: "#FFFFFF"
  tertiary-container: "#F6ECEE"
  on-tertiary-container: "#512127"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
  error-container: "#FFDAD6"
  on-error-container: "#93000A"
  background: "#FBF9F4"
  on-background: "#1B1C19"
  surface: "#FBF9F4"
  surface-container-lowest: "#FFFFFF"
  surface-container-low: "#F5F3EE"
  surface-container: "#F0EEE9"
  surface-container-high: "#EAE8E3"
  surface-container-highest: "#E4E2DD"
  on-surface: "#1B1C19"
  on-surface-variant: "#434843"
  outline: "#737873"
  outline-variant: "#D5D2CA"
  burgundy-border: "#C9A8AC"
  sage-tint: "#E8EFE9"
```

## Typography

FindLoop uses an editorial pairing: **Gelasio** for display and page headlines, **PT Sans** for UI titles, body copy, and form labels, and **Source Code Pro** for item IDs, match scores, and tabular timestamps.

```yaml
typography:
  display-lg:
    fontFamily: "Gelasio"
    fontSize: 40px
    fontWeight: 600
    lineHeight: 48px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Gelasio"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Gelasio"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 40px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Gelasio"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: 0px
  title-lg:
    fontFamily: "PT Sans"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "PT Sans"
    fontSize: 16px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "PT Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "PT Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "PT Sans"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "PT Sans"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 0.25px
  label-sm:
    fontFamily: "PT Sans"
    fontSize: 11px
    fontWeight: 700
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

The application uses a persistent left sidebar (`260px` wide on desktop, collapsible drawer on mobile) on a Warm Beige (`surface-container-low`) surface, paired with a Soft Ivory (`surface`) main content area. Content sits within a max-width `1280px` container with generous `24px`–`32px` padding and a strict `4px`/`8px` spacing scale.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 40px
  page-margin: 32px
```

## Elevation & Depth

Hierarchy is achieved through subtle tonal layering (Soft Ivory canvas → Warm Beige sidebar/containers → Pure White cards) combined with crisp `1px` `outline-variant` borders and ultra-soft ambient shadows (`0 1px 3px rgba(27, 28, 25, 0.04), 0 4px 12px rgba(27, 28, 25, 0.03)`). Muted burgundy (`burgundy-border`) is used sparingly for thin `1px` accent borders on featured or matched cards.

## Shapes

All interactive controls, cards, and inputs use subtle, refined corner radii between `8px` and `12px`, with `full` pills reserved exclusively for compact status chips and avatars.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 10px
  lg: 12px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are understated and tactile, limited to color, border, opacity, and subtle `transform` changes. No excessive animations or looping effects.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone:** Warm, calm, reassuring, and clear—never bureaucratic or overly playful.
- **Capitalisation:** Sentence case for headings, form labels, and table headers; concise verb-first labels for buttons (e.g., `Submit Lost Report`, `View Match Details`, `Review Claim`).
- **Formatting:** Tabular figures (`tabular-nums`) for all counts, dates, match percentages, and report IDs (`FL-2048`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`

## Do's and Don'ts

- **Do:** Keep the entire application strictly light-themed.
- **Do:** Use Pure White (`bg-surface-container-lowest`) for cards and forms over Soft Ivory (`bg-surface`) and Warm Beige (`bg-surface-container-low`).
- **Do:** Use Muted Burgundy (`tertiary`, `burgundy-border`, `tertiary-container`) ONLY for very subtle 1px outlines, thin borders, small decorative dots, and occasional understated highlights.
- **Don't:** Never use dark mode, black backgrounds, bright red, neon green, purple, or blue.
- **Don't:** Never use excessive gradients, glassmorphism blurs, or heavy drop shadows.
