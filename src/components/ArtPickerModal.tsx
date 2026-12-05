import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Search, X } from 'lucide-react';
import { extractCardImageUrls, fetchCardPrintings } from '../services/scryfall';
import { DeckCard, ScryfallPrinting } from '../types/mtg';

export type FrameFilter =
  | 'all'
  | 'borderless'
  | 'extendedart'
  | 'showcase'
  | 'retro';

interface ArtPickerModalProps {
  card: DeckCard | null;
  onClose: () => void;
  onSelectPrinting: (cardId: string, printing: ScryfallPrinting) => void;
}

const FRAME_FILTERS: { id: FrameFilter; label: string }[] = [
  { id: 'all', label: 'All Art' },
  { id: 'borderless', label: 'Borderless' },
  { id: 'extendedart', label: 'Extended Art' },
  { id: 'showcase', label: 'Showcase' },
  { id: 'retro', label: 'Retro Frame' },
];

function matchesFrameFilter(
  printing: ScryfallPrinting,
  filter: FrameFilter
): boolean {
  if (filter === 'all') return true;
  const effects = printing.frame_effects ?? [];
  switch (filter) {
    case 'borderless':
      return (
        printing.border_color === 'borderless' ||
        effects.includes('borderless')
      );
    case 'extendedart':
      return effects.includes('extendedart');
    case 'showcase':
      return effects.includes('showcase');
    case 'retro':
      return printing.frame === '1993' || printing.frame === '1997';
    default:
      return true;
  }
}

export const ArtPickerModal: React.FC<ArtPickerModalProps> = ({
  card,
  onClose,
  onSelectPrinting,
}) => {
  const [printings, setPrintings] = useState<ScryfallPrinting[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [frameFilter, setFrameFilter] = useState<FrameFilter>('all');

  useEffect(() => {
    if (!card) return;
    let cancelled = false;

    setPrintings([]);
    setError(null);
    setSearchQuery('');
    setFrameFilter('all');
    setIsLoading(true);

    fetchCardPrintings(card.name)
      .then((results) => {
        if (!cancelled) {
          setPrintings(results);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Failed to load printings from Scryfall.'
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [card?.id, card?.name]);

  const filteredPrintings = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return printings.filter((printing) => {
      if (!matchesFrameFilter(printing, frameFilter)) {
        return false;
      }
      if (!query) return true;
      const setName = (printing.set_name ?? '').toLowerCase();
      const setCode = (printing.set ?? '').toLowerCase();
      const artist = (printing.artist ?? '').toLowerCase();
      const collector = (printing.collector_number ?? '').toLowerCase();
      return (
        setName.includes(query) ||
        setCode.includes(query) ||
        artist.includes(query) ||
        collector.includes(query)
      );
    });
  }, [printings, searchQuery, frameFilter]);

  if (!card) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="art-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 bg-bg-canvas/80 backdrop-blur-md flex items-center justify-center p-xl"
    >
      <div className="w-full max-w-[960px] h-[85vh] bg-bg-surface border border-border-subtle rounded-lg flex flex-col overflow-hidden shadow-2xl">
        {/* Sticky Header */}
        <header className="sticky top-0 z-20 shrink-0 bg-bg-surface border-b border-border-subtle px-xl py-lg flex flex-col gap-md">
          <div className="flex items-start justify-between gap-md">
            <div className="flex flex-col gap-xs">
              <div className="flex items-center gap-sm">
                <h1
                  id="art-modal-title"
                  className="font-title text-title-md text-text-primary"
                >
                  {card.name}
                </h1>
                {card.manaCost && (
                  <span className="inline-flex items-center justify-center px-sm py-0 rounded-full bg-bg-elevated border border-border-subtle font-mono text-mono-sm text-text-primary tabular-nums">
                    {card.manaCost}
                  </span>
                )}
              </div>
              <p className="font-body text-body-sm text-text-secondary tabular-nums">
                {isLoading
                  ? 'Searching Scryfall printings...'
                  : `${filteredPrintings.length} of ${printings.length} Printings Shown`}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Art Picker"
              className="w-8 h-8 rounded-md bg-bg-elevated border border-border-subtle text-text-secondary hover:text-text-primary hover:border-accent-hover flex items-center justify-center transition-colors duration-state-change ease-state-change"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Filter & Search Bar */}
          <div className="flex flex-wrap items-center justify-between gap-md">
            <div className="relative flex items-center flex-1 min-w-60">
              <Search
                className="w-4 h-4 text-text-secondary absolute left-md pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by set name, code, or artist..."
                aria-label="Filter printings by set name, code, or artist"
                className="w-full pl-9 pr-md py-sm rounded-md bg-bg-elevated border border-border-subtle text-text-primary placeholder:text-text-secondary font-body text-body-sm focus:outline-none focus:border-accent-primary focus:ring-0 transition-colors duration-state-change ease-state-change"
              />
            </div>

            <nav
              aria-label="Frame style filters"
              className="flex items-center gap-xs flex-wrap"
            >
              {FRAME_FILTERS.map((opt) => {
                const isActive = frameFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setFrameFilter(opt.id)}
                    className={`px-md py-xs rounded-full whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change border ${
                      isActive
                        ? 'bg-accent-soft border-accent-primary text-on-accent-soft'
                        : 'bg-transparent border-transparent text-text-secondary hover:bg-bg-elevated hover:text-text-primary'
                    }`}
                  >
                    <span className="font-label text-label-sm">{opt.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </header>

        {/* Scrollable 4-Column Printings Grid */}
        <div className="flex-1 overflow-y-auto p-xl">
          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-lg">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div key={idx} className="flex flex-col gap-sm">
                  <div className="w-full aspect-[63/88] rounded-[4.75%] bg-bg-elevated border border-border-subtle animate-pulse" />
                  <div className="h-4 w-3/4 rounded bg-bg-elevated animate-pulse" />
                  <div className="h-3 w-1/2 rounded bg-bg-elevated animate-pulse" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="h-full flex items-center justify-center text-center">
              <div className="rounded-md bg-status-danger/15 border border-status-danger px-lg py-md text-status-danger font-body text-body-md">
                {error}
              </div>
            </div>
          ) : filteredPrintings.length === 0 ? (
            <div className="h-full flex items-center justify-center text-center">
              <p className="font-body text-body-md text-text-secondary">
                No printings match your current filter.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-lg items-start">
              {filteredPrintings.map((printing) => {
                const isSelected = printing.id === card.selectedPrintingId;
                const { frontImageUrl } = extractCardImageUrls(printing);

                return (
                  <button
                    key={printing.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onSelectPrinting(card.id, printing)}
                    className="group flex flex-col gap-sm text-left rounded-[4.75%] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary"
                  >
                    <div
                      className={`relative w-full aspect-[63/88] rounded-[4.75%] overflow-hidden bg-bg-canvas transition-all duration-state-change ease-state-change group-hover:-translate-y-0.5 ${
                        isSelected
                          ? 'border-2 border-accent-primary shadow-[0_0_24px_rgba(124,58,237,0.4)]'
                          : 'border border-border-subtle group-hover:border-accent-hover'
                      }`}
                    >
                      {frontImageUrl ? (
                        <img
                          src={frontImageUrl}
                          alt={`${printing.name} — ${printing.set_name} (${printing.set.toUpperCase()} #${printing.collector_number})`}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center p-md text-center font-body text-body-sm text-text-secondary">
                          No Image Available
                        </div>
                      )}

                      {isSelected && (
                        <span className="absolute top-sm right-sm inline-flex items-center gap-xs px-sm py-xs rounded-full bg-accent-primary text-on-accent-primary shadow-md">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span className="font-label text-label-sm">
                            Selected
                          </span>
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col gap-0 px-xs w-full">
                      <span className="font-label text-label-md text-text-primary truncate">
                        {printing.set_name}
                      </span>
                      <div className="flex items-center justify-between gap-xs">
                        <span
                          className={`font-mono text-mono-sm tabular-nums ${
                            isSelected
                              ? 'text-on-accent-soft'
                              : 'text-text-secondary'
                          }`}
                        >
                          {printing.set.toUpperCase()} #{printing.collector_number}
                        </span>
                        <span className="font-body text-body-sm text-text-secondary truncate">
                          {printing.artist ?? 'Unknown'}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
