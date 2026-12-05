# TASKS.md — Build & Verification Checklist

## Phase 1: Foundation & State
- [ ] Scaffold Vite + React + TypeScript + Tailwind CSS project with `lucide-react` and `jspdf`.
- [ ] Configure dark obsidian & purple theme tokens in `index.css` / `tailwind.config.js`.
- [ ] Create `src/types/mtg.ts` and `localStorage` persistence hook for active deck and `PrintSettings`.
- [ ] Bundle a realistic 100-card sample Commander decklist (including Commanders and Double-Faced Cards) for one-click testing.

## Phase 2: Deck Parser & Scryfall Engine
- [ ] Build `src/utils/deckParser.ts` supporting quantities, set codes, comments, and `Commander:` headers.
- [ ] Build `src/services/cache.ts` (IndexedDB wrapper for card metadata and PNG image blobs).
- [ ] Build `src/services/scryfall.ts` with 75-card chunked `POST /cards/collection` batching and `100ms` rate-limit spacing.
- [ ] Implement safe DFC (`card_faces`) extraction for front and back `png` image URLs.

## Phase 3: Workspace UI & Art Picker
- [ ] Build Top Navbar with deck title editor, `100 / 100` status badge, type/DFC filter pills, and Export CTA.
- [ ] Build Left Sidebar with decklist textarea, Sync button, basic-land exclusion toggle, and unparsed-card error alerts.
- [ ] Build Center Visual Grid with Commander crown badges, zoom density slider, DFC flip-preview toggle, and quantity steppers.
- [ ] Build Art Picker Modal fetching `unique=prints` from Scryfall with set/frame filtering and instant art replacement.

## Phase 4: Exact-Scale PDF Export
- [ ] Build Right Sidebar with live 3×3 page wireframe preview, paper size selector (`Letter` / `A4`), gap selector (`0/1/2mm`), and crop-mark controls.
- [ ] Build `src/services/pdfGenerator.ts` using `jsPDF` in `mm` units at strict `63mm × 88mm` card dimensions.
- [ ] Add progress modal during PDF generation and verify 1:1 physical print alignment.