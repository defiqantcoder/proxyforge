---
name: "ProxyForge EDH — Design System"
description: "High-craft dark-mode creative studio design system for Magic: The Gathering Commander proxy deck building and printing."
---

# DESIGN.md — ProxyForge EDH Design System

## 1. Aesthetic Direction
- **Theme:** High-craft dark-mode creative studio tool tailored for tabletop card collectors.
- **Tone:** Obsidian surfaces, subtle hairline borders, high-contrast typography, and vibrant royal purple interactive accents. Card artwork is the visual hero; UI chrome stays understated and low-glare.

## 2. Color Tokens
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#0B0D12` | Main app background behind the card grid |
| `--bg-surface` | `#131720` | Left/Right sidebars, Top navbar, Modal containers |
| `--bg-elevated` | `#1B202C` | Hover states, dropdown menus, input fields |
| `--border-subtle` | `#242B3D` | 1px panel dividers and card slot outlines |
| `--accent-primary` | `#7C3AED` | Primary CTA buttons ("Export Print PDF", "Sync Deck") |
| `--accent-hover` | `#9333EA` | Hover state for primary buttons and active rings |
| `--accent-soft` | `rgba(124, 58, 237, 0.15)` | Active filter pills, selected printing highlights |
| `--text-primary` | `#F8FAFC` | Headings, card titles, primary labels |
| `--text-secondary` | `#94A3B8` | Metadata, set codes, helper text |
| `--status-success` | `#10B981` | `100 / 100 Cards` valid Commander deck badge |
| `--status-warning` | `#F59E0B` | Incomplete deck count or unparsed card warning |
| `--status-danger` | `#EF4444` | Clear deck action, card not found error |

```yaml
colors:
  bg-canvas: "#0B0D12"
  bg-surface: "#131720"
  bg-elevated: "#1B202C"
  border-subtle: "#242B3D"
  accent-primary: "#7C3AED"
  on-accent-primary: "#FFFFFF"
  accent-hover: "#9333EA"
  on-accent-hover: "#FFFFFF"
  accent-soft: "#1D1732"
  on-accent-soft: "#DDD6FE"
  text-primary: "#F8FAFC"
  text-secondary: "#94A3B8"
  status-success: "#10B981"
  on-status-success: "#0B0D12"
  status-warning: "#F59E0B"
  on-status-warning: "#0B0D12"
  status-danger: "#EF4444"
  on-status-danger: "#0B0D12"
  paper-white: "#F8FAFC"
  on-paper-white: "#0B0D12"
```

## 3. Typography
- **UI & Headings:** `Inter`, system-ui, sans-serif.
  - Top Bar Deck Title: `16px` SemiBold (`600`).
  - Section Headers: `12px` Bold (`700`), uppercase, `0.06em` letter-spacing, `--text-secondary`.
- **Monospace Data:** `JetBrains Mono`, monospace.
  - Decklist textarea (`13px`, line-height `1.6`), collector numbers, and millimeter print dimension readouts (`63mm × 88mm`).

```yaml
typography:
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.01em
  section-header:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 0.06em
  label-lg:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0em
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: "Inter"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.02em
  body-md:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0em
  body-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0em
  mono-md:
    fontFamily: "JetBrains Mono"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0em
  mono-sm:
    fontFamily: "JetBrains Mono"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0em
```

## 4. Layout & Component Specs
- **Workspace Shell:** Full-viewport (`100vh`) 3-column layout with fixed `56px` top header:
  - Left Sidebar: `320px` width (collapsible on smaller viewports).
  - Center Canvas: `flex-1` scrollable grid (`padding: 24px`).
  - Right Sidebar: `280px` width.
- **MTG Card Aspect Ratio & Radius:**
  - Strict aspect ratio `63 / 88` (`aspect-[63/88]`).
  - Border radius `4.75%` (`rounded-[4.75%]`) to match authentic Magic card corners.
- **Art Picker Modal:**
  - Centered backdrop blur overlay (`rgba(11, 13, 18, 0.8)`), max-width `960px`, `85vh` height, 4-column responsive printing grid with sticky header and filter bar.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px

rounded:
  sm: 4px
  DEFAULT: 6px
  md: 8px
  lg: 12px
  full: 9999px

motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  overlay-enter:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
- **Toggle** → `@components/toggle.html` — `toggle-standard`, `toggle-label`, `toggle-description`
