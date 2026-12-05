# SPEC.md — ProxyForge EDH Technical Specification

## 1. Core User Flow
1. **Import:** User pastes a raw text decklist (Moxfield, Archidekt, ManaBox, or MTGO format) into the left sidebar and clicks **Sync Deck**.
2. **Resolve:** App parses quantities, set codes (optional), and Commander designations, then batch-fetches high-res card data from Scryfall.
3. **Customize Art:** User browses the 100-card visual grid, clicks any card to open the **Art Picker Modal**, and selects from all available Scryfall printings (Borderless, Showcase, Retro Frame, Secret Lair, etc.).
4. **Configure & Export:** User sets paper size (`US Letter` or `A4`), card gap (`0mm`–`2mm`), crop marks, and DFC back-face options, then downloads a print-ready PDF.

## 2. Data Models (`src/types/mtg.ts`)

```typescript
export interface DeckCard {
  id: string;                  // Unique entry ID in deck
  name: string;                // Canonical Oracle name
  quantity: number;            // 1 for singleton EDH, 1-99 for basics
  isCommander: boolean;
  isBasicLand: boolean;
  isDoubleFaced: boolean;
  selectedPrintingId: string;  // Scryfall UUID of chosen art
  frontImageUrl: string;       // High-res PNG URL (745x1040)
  backImageUrl?: string;       // High-res PNG URL for DFC back face
  setCode: string;
  collectorNumber: string;
  manaCost: string;
  cmc: number;
  typeLine: string;
  colorIdentity: string[];
}

export interface PrintSettings {
  paperSize: 'letter' | 'a4';  // letter: 215.9x279.4mm, a4: 210x297mm
  cardGapMm: 0 | 1 | 2;
  showCropMarks: boolean;
  cropMarkColor: '#000000' | '#888888';
  includeDfcBacks: boolean;
  excludeBasicLands: boolean;
}
```

## 3. Functional Requirements

### 3.1 Decklist Parser (`src/utils/deckParser.ts`)
- Regex support for:
  - `^(\d+)x?\s+([^(]+?)(?:\s+\(([A-Za-z0-9]+)\)\s*([A-Za-z0-9-]+))?(?:\s+\*F\*)?$`
- Recognize section headers: `Commander`, `Deck`, `Mainboard`, `Sideboard`, `Maybeboard`. Ignore `Sideboard`/`Maybeboard` by default or tag appropriately; auto-assign `isCommander = true` for cards under `Commander:`.
- Flag unrecognized lines in a non-blocking warning banner with exact line text.

### 3.2 Scryfall Client & Cache (`src/services/scryfall.ts`, `src/services/cache.ts`)
- **Batch Endpoint:** `POST https://api.scryfall.com/cards/collection`
  - Payload: `{ identifiers: [{ name: "Sol Ring" }, ...] }` (max 75 per call).
  - If the user specified a `(SET)` code in their decklist, optionally match that printing first, falling back to the default newest printing.
- **Printings Search Endpoint:** `GET https://api.scryfall.com/cards/search?q=!"<Exact Name>"&unique=prints&include_extras=true`
  - Paginate if `has_more === true` (`next_page`).
- **Caching Strategy:**
  - Store Scryfall card objects in IndexedDB (`cards_store`) keyed by `oracle_id` or exact lowercase name.
  - Store fetched image `Blob`s in IndexedDB (`images_store`) keyed by image URL so PDF exports reuse cached PNGs immediately.

### 3.3 PDF Layout & Math (`src/services/pdfGenerator.ts`)
- **Grid:** Fixed **3 columns × 3 rows** (9 cards per page).
- **Card Size:** Fixed `CARD_W = 63` mm, `CARD_H = 88` mm.
- **Grid Dimensions:**
  - `gridWidth = (3 * 63) + (2 * cardGapMm)`
  - `gridHeight = (3 * 88) + (2 * cardGapMm)`
  - `marginX = (pageWidth - gridWidth) / 2`
  - `marginY = (pageHeight - gridHeight) / 2`
- **Crop Marks:**
  - Draw `0.15mm` lines extending from the page edge (or `5mm` outside the grid) aligned to every column start/end X-coordinate and row start/end Y-coordinate so straight-edge cutters line up cleanly without drawing over card art.