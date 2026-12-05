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

## 3. Typography
- **UI & Headings:** `Inter`, system-ui, sans-serif.
  - Top Bar Deck Title: `16px` SemiBold (`600`).
  - Section Headers: `12px` Bold (`700`), uppercase, `0.06em` letter-spacing, `--text-secondary`.
- **Monospace Data:** `JetBrains Mono`, monospace.
  - Decklist textarea (`13px`, line-height `1.6`), collector numbers, and millimeter print dimension readouts (`63mm × 88mm`).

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