# AGENTS.md — ProxyForge EDH

This file defines the architectural rules, coding conventions, and domain constraints for AI agents (Google AI Studio, Antigravity `agy`) working on **ProxyForge EDH**.

## 1. Project Overview
ProxyForge EDH is a 100% client-side, local-first web application for importing Magic: The Gathering Commander decklists, selecting alternate card printings/artwork via the Scryfall API, and generating exact 1:1 scale (`63mm × 88mm`) printable PDF proxy sheets.

## 2. Tech Stack & Dependencies
- **Framework:** React 19 + TypeScript + Vite
- **Styling:** Tailwind CSS (Dark mode only, obsidian/slate surfaces with royal purple `#7C3AED` primary accents)
- **Icons:** `lucide-react`
- **PDF Engine:** `jspdf` (Strict millimeter-unit rendering; **NEVER** use `html2canvas` or DOM-to-PDF screenshot libraries)
- **Local Storage:** Native IndexedDB (or `idb-keyval`) for card metadata and PNG Blob caching; `localStorage` for active deck state and user preferences.

## 3. Hard Domain Constraints (DO NOT VIOLATE)
1. **Physical Print Accuracy (`63mm × 88mm`):**
   - Standard MTG cards measure **63mm × 88mm**. Every `doc.addImage()` call in `jsPDF` MUST pass exact millimeter dimensions (`width = 63`, `height = 88`) initialized with `unit: 'mm'`.
   - Never apply browser CSS transforms or pixel-to-point approximations that alter physical card scale.
2. **Scryfall API Rate Limiting & Batching:**
   - Scryfall enforces strict rate limits (`50-100ms` between requests; max 2 req/sec on search endpoints).
   - **Deck Imports:** Always batch unique card names into chunks of **≤ 75** and `POST` to `https://api.scryfall.com/cards/collection`. Never fire 100 individual `GET` requests.
   - **Art Printings:** Only fetch `https://api.scryfall.com/cards/search?q=!"<Card Name>"&unique=prints&include_extras=true` on-demand when the user opens the Art Picker modal for a specific card.
3. **Double-Faced Card (DFC) Safety:**
   - Cards with `layout` of `transform`, `modal_dfc`, `reversible_card`, or `meld` do **not** have a root `image_uris` object on Scryfall. Always read `card.card_faces[0].image_uris.png` and `card.card_faces[1].image_uris.png` with optional chaining.
4. **Zero Backend Architecture:**
   - Do not introduce Node/Express backends, databases, or authentication walls. All image fetching (`cards.scryfall.io` supports CORS) and PDF generation happen in the browser.

## 4. Code Conventions
- Keep all Scryfall API logic isolated in `src/services/scryfall.ts`.
- Keep all IndexedDB caching isolated in `src/services/cache.ts`.
- Keep all `jsPDF` grid math, crop-mark drawing, and image-to-blob conversion isolated in `src/services/pdfGenerator.ts`.
- Prefer small, focused functional components with strict TypeScript interfaces (`src/types/mtg.ts`).