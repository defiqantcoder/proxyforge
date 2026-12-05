import React, { useMemo, useState } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { DeckCard } from '../types/mtg';

interface LeftSidebarProps {
  rawDecklist: string;
  onRawDecklistChange: (value: string) => void;
  onSyncDeck: () => void;
  onClearDeck: () => void;
  isSyncing: boolean;
  cards: DeckCard[];
  unparsedLines: string[];
  notFoundCards: string[];
  syncError: string | null;
  excludeBasicLands: boolean;
  onToggleExcludeBasics: () => void;
}

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  rawDecklist,
  onRawDecklistChange,
  onSyncDeck,
  onClearDeck,
  isSyncing,
  cards,
  unparsedLines,
  notFoundCards,
  syncError,
  excludeBasicLands,
  onToggleExcludeBasics,
}) => {
  const [activeTab, setActiveTab] = useState<'decklist' | 'stats'>('decklist');

  const stats = useMemo(() => {
    const manaCurve = [0, 0, 0, 0, 0, 0]; // 1, 2, 3, 4, 5, 6+
    let totalNonLandCmc = 0;
    let nonLandCount = 0;

    let lands = 0;
    let creatures = 0;
    let planeswalkers = 0;
    let artifacts = 0;
    let instantsSorceries = 0;
    let other = 0;

    for (const card of cards) {
      const typeLower = card.typeLine.toLowerCase();
      const isLand = card.isBasicLand || typeLower.includes('land');

      if (isLand) {
        lands += card.quantity;
      } else {
        totalNonLandCmc += card.cmc * card.quantity;
        nonLandCount += card.quantity;
        const bucket = Math.min(Math.max(Math.round(card.cmc), 1), 6) - 1;
        manaCurve[bucket] += card.quantity;

        if (typeLower.includes('planeswalker')) {
          planeswalkers += card.quantity;
        } else if (typeLower.includes('creature')) {
          creatures += card.quantity;
        } else if (typeLower.includes('artifact')) {
          artifacts += card.quantity;
        } else if (typeLower.includes('instant') || typeLower.includes('sorcery')) {
          instantsSorceries += card.quantity;
        } else {
          other += card.quantity;
        }
      }
    }

    const maxBucket = Math.max(...manaCurve, 1);
    const avgCmc = nonLandCount > 0 ? (totalNonLandCmc / nonLandCount).toFixed(2) : '0.00';

    return {
      manaCurve,
      maxBucket,
      avgCmc,
      lands,
      creatures,
      planeswalkers,
      artifacts,
      instantsSorceries,
      other,
    };
  }, [cards]);

  const canClear = rawDecklist.trim().length > 0 || cards.length > 0;

  return (
    <aside
      aria-label="Decklist Editor"
      className="w-full lg:w-80 shrink-0 bg-bg-surface border-b lg:border-b-0 lg:border-r border-border-subtle flex flex-col justify-between p-lg gap-md"
    >
      <div className="flex flex-col gap-md flex-1 min-h-0">
        {/* Segmented Tabs: Decklist & Deck Stats */}
        <div
          role="tablist"
          aria-label="Decklist views"
          className="grid grid-cols-2 p-xs rounded-md bg-bg-canvas border border-border-subtle gap-xs"
        >
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'decklist'}
            onClick={() => setActiveTab('decklist')}
            className={`px-md py-xs rounded-sm transition-colors duration-state-change ease-state-change ${
              activeTab === 'decklist'
                ? 'bg-bg-elevated text-text-primary'
                : 'bg-transparent text-text-secondary hover:text-text-primary'
            }`}
          >
            <span className="font-label text-label-md">Decklist</span>
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'stats'}
            onClick={() => setActiveTab('stats')}
            className={`px-md py-xs rounded-sm transition-colors duration-state-change ease-state-change ${
              activeTab === 'stats'
                ? 'bg-bg-elevated text-text-primary'
                : 'bg-transparent text-text-secondary hover:text-text-primary'
            }`}
          >
            <span className="font-label text-label-md">Deck Stats</span>
          </button>
        </div>

        {/* TAB PANEL 1: Decklist */}
        {activeTab === 'decklist' ? (
          <div className="flex flex-col gap-md flex-1 min-h-0">
            <div className="flex items-center justify-between">
              <span className="font-section text-section-header uppercase text-text-secondary">
                Commander &amp; 99
              </span>
              <span className="font-mono text-mono-sm text-text-secondary tabular-nums">
                Moxfield / MTGO
              </span>
            </div>

            <textarea
              aria-label="MTG Decklist"
              spellCheck={false}
              rows={18}
              value={rawDecklist}
              onChange={(e) => onRawDecklistChange(e.target.value)}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !isSyncing) {
                  e.preventDefault();
                  onSyncDeck();
                }
              }}
              placeholder="Paste Moxfield, Archidekt, or ManaBox list here..."
              className="w-full flex-1 min-h-80 rounded-md bg-bg-canvas border border-border-subtle focus:border-accent-primary focus:ring-0 focus:outline-none p-md font-mono text-mono-md text-text-primary placeholder:text-text-secondary resize-none leading-relaxed"
            />

            <div className="flex items-center gap-sm">
              <button
                type="button"
                disabled={isSyncing}
                onClick={onSyncDeck}
                className="flex-1 inline-flex items-center justify-center gap-xs px-lg py-sm rounded-md bg-accent-primary text-on-accent-primary hover:bg-accent-hover disabled:opacity-60 disabled:cursor-wait transition-colors duration-state-change ease-state-change"
              >
                <RefreshCw
                  className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span className="font-label text-label-lg">
                  {isSyncing ? 'Syncing...' : 'Sync Deck'}
                </span>
              </button>
              <button
                type="button"
                disabled={!canClear || isSyncing}
                onClick={onClearDeck}
                className={`px-md py-sm rounded-md bg-bg-elevated border border-border-subtle transition-colors duration-state-change ease-state-change ${
                  canClear && !isSyncing
                    ? 'text-text-secondary hover:text-status-danger hover:border-status-danger'
                    : 'text-text-secondary/50 cursor-not-allowed'
                }`}
              >
                <span className="font-label text-label-md">Clear</span>
              </button>
            </div>
          </div>
        ) : (
          /* TAB PANEL 2: Deck Stats */
          <div className="flex flex-col gap-lg flex-1">
            <div>
              <span className="font-section text-section-header uppercase text-text-secondary block mb-sm">
                Mana Curve (Avg CMC: {stats.avgCmc})
              </span>
              <div className="bg-bg-canvas border border-border-subtle rounded-md p-md flex items-end justify-between gap-xs h-32">
                {['1', '2', '3', '4', '5', '6+'].map((label, idx) => {
                  const count = stats.manaCurve[idx];
                  const heightPct = Math.round((count / stats.maxBucket) * 100);
                  return (
                    <div
                      key={label}
                      className="flex flex-col items-center justify-end gap-xs flex-1 h-full"
                    >
                      <div className="w-full flex items-end justify-center flex-1">
                        <div
                          className="w-full bg-accent-primary rounded-t-sm transition-all duration-state-change"
                          style={{ height: `${Math.max(heightPct, count > 0 ? 12 : 4)}%` }}
                          title={`${label} CMC: ${count} cards`}
                        />
                      </div>
                      <span className="font-mono text-mono-sm text-text-secondary">
                        {label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="font-section text-section-header uppercase text-text-secondary block mb-sm">
                Type Breakdown
              </span>
              <div className="bg-bg-canvas border border-border-subtle rounded-md p-md flex flex-col gap-sm">
                <div className="flex justify-between items-center">
                  <span className="font-body text-body-sm text-text-secondary">Lands</span>
                  <span className="font-mono text-mono-sm text-text-primary tabular-nums">
                    {stats.lands}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-body text-body-sm text-text-secondary">Creatures</span>
                  <span className="font-mono text-mono-sm text-text-primary tabular-nums">
                    {stats.creatures}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-body text-body-sm text-text-secondary">
                    Artifacts &amp; Ramp
                  </span>
                  <span className="font-mono text-mono-sm text-text-primary tabular-nums">
                    {stats.artifacts}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-body text-body-sm text-text-secondary">
                    Instants &amp; Sorceries
                  </span>
                  <span className="font-mono text-mono-sm text-text-primary tabular-nums">
                    {stats.instantsSorceries}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-body text-body-sm text-text-secondary">
                    Planeswalkers &amp; Other
                  </span>
                  <span className="font-mono text-mono-sm text-text-primary tabular-nums">
                    {stats.planeswalkers + stats.other}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer: Amber Warning Banner + Exclude Basic Lands Toggle */}
      <div className="flex flex-col gap-md pt-md border-t border-border-subtle">
        {syncError && (
          <div className="rounded-md bg-status-danger text-on-status-danger px-md py-sm flex items-start gap-sm">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span className="font-body text-body-sm">{syncError}</span>
          </div>
        )}

        {(notFoundCards.length > 0 || unparsedLines.length > 0) && (
          <div className="rounded-md bg-status-warning text-on-status-warning px-md py-sm flex items-start gap-sm">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="flex flex-col min-w-0 gap-xs">
              {notFoundCards.length > 0 && (
                <div className="flex flex-col min-w-0">
                  <span className="font-label text-label-md">
                    {notFoundCards.length}{' '}
                    {notFoundCards.length === 1 ? 'card' : 'cards'} not found on Scryfall
                  </span>
                  <span className="font-mono text-mono-sm opacity-90 truncate">
                    {notFoundCards.join(', ')}
                  </span>
                </div>
              )}
              {unparsedLines.length > 0 && (
                <div className="flex flex-col min-w-0">
                  <span className="font-label text-label-md">
                    {unparsedLines.length} unrecognized{' '}
                    {unparsedLines.length === 1 ? 'line' : 'lines'}
                  </span>
                  <span className="font-mono text-mono-sm opacity-90 truncate">
                    {unparsedLines[0]}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        <label className="flex items-center justify-between gap-md cursor-pointer">
          <span className="font-body text-body-md text-text-primary">
            Exclude Basic Lands
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={excludeBasicLands}
            onClick={onToggleExcludeBasics}
            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border p-0 transition-colors duration-state-change ease-state-change ${
              excludeBasicLands
                ? 'bg-accent-primary border-accent-primary justify-end'
                : 'bg-bg-elevated border-border-subtle justify-start'
            }`}
          >
            <span
              className={`pointer-events-none block h-4 w-4 rounded-full transition-transform duration-state-change ease-state-change ${
                excludeBasicLands ? 'bg-on-accent-primary' : 'bg-text-secondary'
              }`}
            />
          </button>
        </label>
      </div>
    </aside>
  );
};
