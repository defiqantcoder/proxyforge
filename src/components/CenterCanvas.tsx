import React, { useState } from 'react';
import {
  ClipboardPaste,
  Crown,
  FlipHorizontal2,
  Layers,
  Palette,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { DeckCard } from '../types/mtg';

export type SortMode = 'type' | 'cmc' | 'color' | 'name';

interface CenterCanvasProps {
  cards: DeckCard[];
  zoomLevel: 1 | 2 | 3;
  onZoomChange: (zoom: 1 | 2 | 3) => void;
  sortMode: SortMode;
  onSortChange: (sort: SortMode) => void;
  onLoadSample: () => void;
  onPasteClipboard: () => void;
  onImportDrop: (text: string, fileName: string) => void;
  onUpdateQuantity: (id: string, delta: number) => void;
  onOpenArtPicker: (card: DeckCard) => void;
  onResetArt: () => void;
}

const ZOOM_LABELS: Record<1 | 2 | 3, string> = {
  1: 'Small',
  2: 'Medium',
  3: 'Large',
};

const ZOOM_GRID_CLASSES: Record<1 | 2 | 3, string> = {
  1: 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-5',
  2: 'grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-4',
  3: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-3',
};

export const CenterCanvas: React.FC<CenterCanvasProps> = ({
  cards,
  zoomLevel,
  onZoomChange,
  sortMode,
  onSortChange,
  onLoadSample,
  onPasteClipboard,
  onImportDrop,
  onUpdateQuantity,
  onOpenArtPicker,
  onResetArt,
}) => {
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});
  const [isDragging, setIsDragging] = useState(false);

  const toggleFlip = (id: string) => {
    setFlippedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportDrop(reader.result, file.name);
      }
    };
    reader.readAsText(file);
  };

  if (cards.length === 0) {
    return (
      <main
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className="flex-1 bg-bg-canvas flex items-center justify-center p-xl min-w-0"
      >
        <div
          className={`w-full max-w-[540px] rounded-2xl border-2 border-dashed p-2xl flex flex-col items-center text-center gap-lg transition-colors duration-state-change ${
            isDragging
              ? 'border-accent-primary bg-accent-soft/30'
              : 'border-border-subtle bg-bg-surface/60'
          }`}
        >
          <div className="w-16 h-16 rounded-lg bg-accent-soft border border-accent-primary shadow-[0_0_28px_rgba(124,58,237,0.4)] flex items-center justify-center">
            <Layers className="w-8 h-8 text-on-accent-soft" aria-hidden="true" />
          </div>

          <div className="flex flex-col gap-sm">
            <h1 className="font-title text-title-md text-text-primary text-balance">
              Start Building Your Commander Proxy Sheet
            </h1>
            <p className="font-body text-body-md text-text-secondary text-pretty max-w-md mx-auto">
              Paste a 100-card decklist on the left, drop a .txt deck file here, or load a
              sample Commander deck to preview 63mm × 88mm print sheets.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-md pt-xs">
            <button
              type="button"
              onClick={onLoadSample}
              className="inline-flex items-center justify-center gap-sm px-lg py-md rounded-md bg-accent-primary text-on-accent-primary hover:bg-accent-hover whitespace-nowrap transition-colors duration-state-change ease-state-change shadow-sm"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span className="font-label text-label-lg">Load Sample Commander Deck</span>
            </button>

            <button
              type="button"
              onClick={onPasteClipboard}
              className="inline-flex items-center justify-center gap-sm px-lg py-md rounded-md bg-bg-elevated border border-border-subtle text-text-primary hover:border-accent-hover whitespace-nowrap transition-colors duration-state-change ease-state-change"
            >
              <ClipboardPaste className="w-4 h-4 text-text-secondary" aria-hidden="true" />
              <span className="font-label text-label-lg">Paste from Clipboard</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-sm pt-md border-t border-border-subtle w-full">
            <span className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-bg-canvas border border-border-subtle font-label text-label-sm text-text-secondary whitespace-nowrap">
              <span className="font-mono text-mono-sm text-on-accent-soft">1.</span> Import List
            </span>
            <span className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-bg-canvas border border-border-subtle font-label text-label-sm text-text-secondary whitespace-nowrap">
              <span className="font-mono text-mono-sm text-on-accent-soft">2.</span> Pick Alternate Art
            </span>
            <span className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-bg-canvas border border-border-subtle font-label text-label-sm text-text-secondary whitespace-nowrap">
              <span className="font-mono text-mono-sm text-on-accent-soft">3.</span> Print at 100% Scale
            </span>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 bg-bg-canvas flex flex-col min-w-0">
      {/* Canvas Top Toolbar */}
      <div className="px-xl py-md border-b border-border-subtle bg-bg-canvas flex flex-wrap items-center justify-between gap-md">
        <div className="flex items-center gap-lg">
          <div className="flex items-center gap-sm">
            <span className="font-label text-label-md text-text-secondary">Zoom</span>
            <span className="font-label text-label-sm text-text-secondary">Small</span>
            <input
              type="range"
              min={1}
              max={3}
              step={1}
              value={zoomLevel}
              onChange={(e) => onZoomChange(Number(e.target.value) as 1 | 2 | 3)}
              aria-label="Card grid zoom level"
              className="w-24 accent-accent-primary cursor-pointer"
            />
            <span className="font-label text-label-sm text-text-primary w-12">
              {ZOOM_LABELS[zoomLevel]}
            </span>
          </div>

          <div className="h-4 w-px bg-border-subtle" />

          <div className="flex items-center gap-sm">
            <label htmlFor="sort-select" className="font-label text-label-md text-text-secondary">
              Sort
            </label>
            <select
              id="sort-select"
              value={sortMode}
              onChange={(e) => onSortChange(e.target.value as SortMode)}
              className="rounded-md bg-bg-elevated border border-border-subtle text-text-primary font-label text-label-md px-md py-xs focus:outline-none focus:border-accent-primary focus:ring-0"
            >
              <option value="type">Card Type</option>
              <option value="cmc">Mana Value</option>
              <option value="color">Color</option>
              <option value="name">Name</option>
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={onResetArt}
          className="inline-flex items-center gap-xs px-md py-xs rounded-md bg-transparent text-text-secondary hover:bg-bg-elevated hover:text-text-primary transition-colors duration-state-change ease-state-change"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span className="font-label text-label-md">Reset Art</span>
        </button>
      </div>

      {/* Scrollable Card Grid */}
      <div className="p-xl overflow-y-auto flex-1">
        <div className={`grid ${ZOOM_GRID_CLASSES[zoomLevel]} gap-lg items-start`}>
          {cards.map((card) => {
            const isFlipped = Boolean(flippedIds[card.id]);
            const activeImage =
              isFlipped && card.backImageUrl ? card.backImageUrl : card.frontImageUrl;

            return (
              <article
                key={card.id}
                onClick={() => onOpenArtPicker(card)}
                className={`group relative aspect-[63/88] rounded-[4.75%] bg-bg-surface overflow-hidden flex flex-col justify-between cursor-pointer transition-transform duration-state-change ease-state-change hover:-translate-y-0.5 ${
                  card.isCommander
                    ? 'border-2 border-accent-primary shadow-[0_0_24px_rgba(124,58,237,0.35)]'
                    : 'border border-border-subtle hover:border-accent-hover'
                }`}
              >
                {/* Commander Crown Badge */}
                {card.isCommander && (
                  <div className="absolute top-sm left-sm z-10 inline-flex items-center gap-xs px-sm py-xs rounded-full bg-accent-primary text-on-accent-primary shadow-md">
                    <Crown className="w-3 h-3" aria-hidden="true" />
                    <span className="font-label text-label-sm">Commander</span>
                  </div>
                )}

                {/* Quantity Badge (when > 1) */}
                {card.quantity > 1 && (
                  <div className="absolute top-sm right-sm z-10 px-sm py-xs rounded-full bg-bg-canvas/90 border border-border-subtle font-mono text-mono-sm text-text-primary tabular-nums">
                    {card.quantity}×
                  </div>
                )}

                {activeImage ? (
                  <img
                    src={activeImage}
                    alt={card.name}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  /* Structured Placeholder Card Frame prior to Scryfall Art Fetch */
                  <div className="w-full h-full flex flex-col justify-between p-sm">
                    <div
                      className={`flex items-center justify-between gap-xs px-xs ${
                        card.isCommander ? 'pt-xl' : 'pt-xs'
                      }`}
                    >
                      <span className="font-label text-label-md text-text-primary truncate">
                        {card.name}
                      </span>
                      {card.manaCost && (
                        <span className="font-mono text-mono-sm text-on-accent-soft shrink-0">
                          {card.manaCost}
                        </span>
                      )}
                    </div>

                    <div className="relative w-full aspect-[4/3] rounded-sm overflow-hidden border border-border-subtle bg-bg-elevated/60 my-xs flex items-center justify-center">
                      <Layers className="w-6 h-6 text-text-secondary/40" aria-hidden="true" />
                      {card.isDoubleFaced && (
                        <span className="absolute top-xs right-xs px-xs rounded-sm bg-bg-canvas/85 font-mono text-mono-sm text-on-accent-soft border border-border-subtle">
                          DFC
                        </span>
                      )}
                    </div>

                    <div className="flex-1 flex flex-col justify-between bg-bg-elevated border border-border-subtle rounded-sm p-sm gap-xs">
                      <span className="font-label text-label-sm text-text-secondary truncate">
                        {card.typeLine || (card.isBasicLand ? 'Basic Land' : 'Magic Card')}
                      </span>
                      <div className="flex items-center justify-between pt-xs border-t border-border-subtle">
                        <span className="font-mono text-mono-sm text-text-secondary">
                          {card.setCode || 'SCRY'}
                          {card.collectorNumber ? ` · ${card.collectorNumber}` : ''}
                        </span>
                        <span className="font-mono text-mono-sm text-text-primary tabular-nums">
                          ×{card.quantity}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Hover Glass Overlay */}
                <div className="absolute inset-0 z-20 bg-bg-canvas/85 opacity-0 group-hover:opacity-100 transition-opacity duration-overlay-enter ease-overlay-enter flex flex-col items-center justify-between p-md">
                  <div className="w-full flex items-center justify-between">
                    {card.isDoubleFaced ? (
                      <>
                        <span className="font-mono text-mono-sm text-on-accent-soft">
                          2 Faces
                        </span>
                        <button
                          type="button"
                          aria-label="Flip Double-Faced Card"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFlip(card.id);
                          }}
                          className="w-7 h-7 rounded-md bg-bg-elevated border border-border-subtle text-text-primary hover:border-accent-hover flex items-center justify-center transition-colors duration-state-change"
                        >
                          <FlipHorizontal2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </>
                    ) : (
                      <div className="w-full flex justify-end">
                        <span className="font-mono text-mono-sm text-text-secondary">
                          {card.isCommander ? 'CMDR' : `${card.setCode || 'AUTO'} ${card.collectorNumber || ''}`}
                        </span>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenArtPicker(card);
                    }}
                    className="inline-flex items-center gap-xs px-md py-sm rounded-md bg-accent-primary text-on-accent-primary hover:bg-accent-hover whitespace-nowrap transition-colors duration-state-change"
                  >
                    <Palette className="w-4 h-4" aria-hidden="true" />
                    <span className="font-label text-label-md">Change Art</span>
                  </button>

                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="flex items-center gap-sm bg-bg-surface border border-border-subtle rounded-full px-sm py-xs"
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onUpdateQuantity(card.id, -1);
                      }}
                      className="w-5 h-5 rounded-full hover:bg-bg-elevated text-text-primary flex items-center justify-center"
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span className="font-mono text-mono-sm text-text-primary tabular-nums px-xs">
                      {card.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onUpdateQuantity(card.id, 1);
                      }}
                      className="w-5 h-5 rounded-full hover:bg-bg-elevated text-text-primary flex items-center justify-center"
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </main>
  );
};
