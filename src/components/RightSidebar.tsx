import React from 'react';
import { Lock } from 'lucide-react';
import { DeckCard, PrintSettings } from '../types/mtg';

interface RightSidebarProps {
  settings: PrintSettings;
  onUpdateSettings: (patch: Partial<PrintSettings>) => void;
  cards: DeckCard[];
}

export const RightSidebar: React.FC<RightSidebarProps> = ({
  settings,
  onUpdateSettings,
  cards,
}) => {
  const printableFaces = cards.reduce((sum, card) => {
    if (settings.excludeBasicLands && card.isBasicLand) return sum;
    const faces = card.isDoubleFaced && settings.includeDfcBacks ? 2 : 1;
    return sum + card.quantity * faces;
  }, 0);

  const pageCount = Math.ceil(printableFaces / 9);
  const gapPx = settings.cardGapMm === 0 ? '0px' : settings.cardGapMm === 1 ? '2px' : '4px';
  const cropBorderColor = settings.cropMarkColor === '#888888' ? '#94A3B8' : '#0B0D12';

  return (
    <aside
      aria-label="Print Settings"
      className="w-full lg:w-72 shrink-0 bg-bg-surface border-t lg:border-t-0 lg:border-l border-border-subtle flex flex-col justify-between p-lg gap-lg"
    >
      <div className="flex flex-col gap-lg">
        <span className="font-section text-section-header uppercase text-text-secondary">
          Print Sheet Layout
        </span>

        {/* Mini Live Wireframe Diagram */}
        <div className="bg-bg-canvas border border-border-subtle rounded-md p-md flex flex-col items-center gap-sm">
          <div className="relative w-32 aspect-[85/110] bg-paper-white rounded-sm p-3 shadow-md flex items-center justify-center">
            {settings.showCropMarks && (
              <>
                <span
                  className="absolute top-1 left-1 w-2 h-2 border-t border-l"
                  style={{ borderColor: cropBorderColor }}
                />
                <span
                  className="absolute top-1 right-1 w-2 h-2 border-t border-r"
                  style={{ borderColor: cropBorderColor }}
                />
                <span
                  className="absolute bottom-1 left-1 w-2 h-2 border-b border-l"
                  style={{ borderColor: cropBorderColor }}
                />
                <span
                  className="absolute bottom-1 right-1 w-2 h-2 border-b border-r"
                  style={{ borderColor: cropBorderColor }}
                />
              </>
            )}

            <div
              className="grid grid-cols-3 w-full h-full"
              style={{ gap: gapPx }}
            >
              {Array.from({ length: 9 }).map((_, idx) => (
                <div
                  key={idx}
                  className="border border-border-subtle bg-bg-elevated/15 rounded-sm"
                />
              ))}
            </div>
          </div>
          <span className="font-mono text-mono-sm text-text-secondary">
            {settings.paperSize === 'a4' ? 'A4' : 'US Letter'} · 3×3 Grid
          </span>
        </div>

        {/* Paper Size Dropdown */}
        <div className="flex flex-col gap-xs">
          <label htmlFor="paper-size-select" className="font-label text-label-md text-text-primary">
            Paper Size
          </label>
          <select
            id="paper-size-select"
            value={settings.paperSize}
            onChange={(e) =>
              onUpdateSettings({ paperSize: e.target.value as 'letter' | 'a4' })
            }
            className="w-full rounded-md bg-bg-elevated border border-border-subtle text-text-primary font-body text-body-sm px-md py-sm focus:outline-none focus:border-accent-primary focus:ring-0"
          >
            <option value="letter">US Letter (8.5&quot; × 11&quot;)</option>
            <option value="a4">A4 (210mm × 297mm)</option>
          </select>
        </div>

        {/* Card Size Locked Readout + 100% Scale Badge */}
        <div className="flex flex-col gap-xs">
          <span className="font-label text-label-md text-text-primary">Card Size</span>
          <div className="flex items-center justify-between rounded-md bg-bg-canvas border border-border-subtle px-md py-sm">
            <div className="flex items-center gap-xs">
              <Lock className="w-3.5 h-3.5 text-text-secondary" aria-hidden="true" />
              <span className="font-mono text-mono-sm text-text-primary tabular-nums">
                63mm × 88mm
              </span>
            </div>
            <span className="px-sm py-0 rounded-full bg-status-success text-on-status-success font-label text-label-sm">
              100% Scale
            </span>
          </div>
        </div>

        {/* Card Gap Segmented Buttons */}
        <div className="flex flex-col gap-xs">
          <span className="font-label text-label-md text-text-primary">Card Gap</span>
          <div className="grid grid-cols-3 p-xs rounded-md bg-bg-canvas border border-border-subtle gap-xs">
            {([0, 1, 2] as const).map((gap) => {
              const isActive = settings.cardGapMm === gap;
              return (
                <button
                  key={gap}
                  type="button"
                  onClick={() => onUpdateSettings({ cardGapMm: gap })}
                  className={`px-sm py-xs rounded-sm font-mono text-mono-sm transition-colors duration-state-change ${
                    isActive
                      ? 'bg-bg-elevated text-text-primary'
                      : 'bg-transparent text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {gap}mm
                </button>
              );
            })}
          </div>
        </div>

        {/* Crop Marks Toggle + Color Selector */}
        <div className="flex flex-col gap-sm">
          <label className="flex items-center justify-between gap-md cursor-pointer">
            <span className="font-label text-label-md text-text-primary">Crop Marks</span>
            <button
              type="button"
              role="switch"
              aria-checked={settings.showCropMarks}
              onClick={() => onUpdateSettings({ showCropMarks: !settings.showCropMarks })}
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border p-0 transition-colors duration-state-change ease-state-change ${
                settings.showCropMarks
                  ? 'bg-accent-primary border-accent-primary justify-end'
                  : 'bg-bg-elevated border-border-subtle justify-start'
              }`}
            >
              <span
                className={`pointer-events-none block h-4 w-4 rounded-full transition-transform duration-state-change ease-state-change ${
                  settings.showCropMarks ? 'bg-on-accent-primary' : 'bg-text-secondary'
                }`}
              />
            </button>
          </label>

          <div className="grid grid-cols-2 p-xs rounded-md bg-bg-canvas border border-border-subtle gap-xs">
            <button
              type="button"
              onClick={() => onUpdateSettings({ cropMarkColor: '#000000' })}
              className={`px-sm py-xs rounded-sm font-label text-label-sm transition-colors duration-state-change ${
                settings.cropMarkColor === '#000000'
                  ? 'bg-bg-elevated text-text-primary'
                  : 'bg-transparent text-text-secondary hover:text-text-primary'
              }`}
            >
              Black
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ cropMarkColor: '#888888' })}
              className={`px-sm py-xs rounded-sm font-label text-label-sm transition-colors duration-state-change ${
                settings.cropMarkColor === '#888888'
                  ? 'bg-bg-elevated text-text-primary'
                  : 'bg-transparent text-text-secondary hover:text-text-primary'
              }`}
            >
              Gray
            </button>
          </div>
        </div>

        {/* DFC Handling Radio Buttons */}
        <div className="flex flex-col gap-xs">
          <span className="font-label text-label-md text-text-primary">DFC Handling</span>
          <div className="flex flex-col gap-xs">
            <label className="flex items-center gap-sm px-md py-sm rounded-md bg-bg-canvas border border-border-subtle cursor-pointer hover:border-accent-hover transition-colors duration-state-change">
              <input
                type="radio"
                name="dfc-handling"
                checked={settings.includeDfcBacks}
                onChange={() => onUpdateSettings({ includeDfcBacks: true })}
                className="text-accent-primary bg-bg-elevated border-border-subtle focus:ring-accent-primary"
              />
              <span className="font-body text-body-sm text-text-primary">
                Print Front &amp; Back
              </span>
            </label>
            <label className="flex items-center gap-sm px-md py-sm rounded-md bg-bg-canvas border border-border-subtle cursor-pointer hover:border-accent-hover transition-colors duration-state-change">
              <input
                type="radio"
                name="dfc-handling"
                checked={!settings.includeDfcBacks}
                onChange={() => onUpdateSettings({ includeDfcBacks: false })}
                className="text-accent-primary bg-bg-elevated border-border-subtle focus:ring-accent-primary"
              />
              <span className="font-body text-body-sm text-text-primary">Front Only</span>
            </label>
          </div>
        </div>
      </div>

      {/* Summary Card at Bottom */}
      <div className="rounded-md bg-accent-soft border border-accent-primary p-md flex flex-col gap-xs">
        <span className="font-section text-section-header uppercase text-on-accent-soft">
          Print Summary
        </span>
        <p className="font-mono text-mono-sm text-text-primary tabular-nums text-balance">
          {printableFaces} Printable {printableFaces === 1 ? 'Face' : 'Faces'} → {pageCount}{' '}
          {pageCount === 1 ? 'Page' : 'Pages'}
        </p>
      </div>
    </aside>
  );
};
