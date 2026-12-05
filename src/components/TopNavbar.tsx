import React, { useRef } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Layers,
  Printer,
  Search,
  Upload,
} from 'lucide-react';

export type CategoryFilter =
  | 'all'
  | 'commander'
  | 'creatures'
  | 'spells'
  | 'lands'
  | 'dfc';

interface TopNavbarProps {
  deckName: string;
  onDeckNameChange: (name: string) => void;
  totalCards: number;
  activeFilter: CategoryFilter;
  onFilterChange: (filter: CategoryFilter) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onImportFile: (text: string, fileName: string) => void;
  onExportPdf: () => void;
}

const FILTER_OPTIONS: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'commander', label: 'Commander' },
  { id: 'creatures', label: 'Creatures' },
  { id: 'spells', label: 'Spells' },
  { id: 'lands', label: 'Lands' },
  { id: 'dfc', label: 'Double-Faced' },
];

export const TopNavbar: React.FC<TopNavbarProps> = ({
  deckName,
  onDeckNameChange,
  totalCards,
  activeFilter,
  onFilterChange,
  searchQuery,
  onSearchChange,
  onImportFile,
  onExportPdf,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isValidCount = totalCards === 100;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportFile(reader.result, file.name);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <header className="sticky top-0 z-30 h-14 shrink-0 bg-bg-surface border-b border-border-subtle px-md flex items-center justify-between gap-sm">
      {/* Left: Brand + Inline Editable Deck Title + Status Badge */}
      <div className="flex items-center gap-sm min-w-0 shrink">
        <div className="flex items-center gap-sm shrink-0">
          <div className="w-7 h-8 rounded-sm bg-accent-soft border border-accent-primary flex items-center justify-center shadow-sm">
            <Layers className="w-4 h-4 text-on-accent-soft" aria-hidden="true" />
          </div>
          <span className="font-title text-title-md text-text-primary tracking-tight whitespace-nowrap">
            ProxyForge EDH
          </span>
        </div>

        <div className="h-5 w-px bg-border-subtle shrink-0" />

        <div className="flex items-center gap-xs min-w-0">
          <input
            type="text"
            value={deckName}
            onChange={(e) => onDeckNameChange(e.target.value)}
            aria-label="Deck title"
            className="bg-transparent border border-transparent hover:border-border-subtle focus:border-accent-primary focus:bg-bg-elevated rounded-sm px-xs py-xs font-label text-label-lg text-text-primary focus:outline-none focus:ring-0 w-40 2xl:w-64 truncate transition-colors duration-state-change ease-state-change"
          />
        </div>

        <span
          className={`inline-flex items-center gap-xs px-sm py-xs rounded-full shrink-0 tabular-nums whitespace-nowrap ${
            isValidCount
              ? 'bg-status-success text-on-status-success'
              : 'bg-status-warning text-on-status-warning'
          }`}
        >
          {isValidCount ? (
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          <span className="font-label text-label-sm">
            {totalCards} / 100 Cards
          </span>
        </span>
      </div>

      {/* Center: Filter Pills + Compact Search */}
      <div className="hidden lg:flex items-center gap-sm shrink-0">
        <nav aria-label="Card category filters" className="flex items-center gap-xs">
          {FILTER_OPTIONS.map((opt) => {
            const isActive = activeFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => onFilterChange(opt.id)}
                className={`px-sm py-xs rounded-full whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change border ${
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

        <div className="relative flex items-center">
          <Search
            className="w-3.5 h-3.5 text-text-secondary absolute left-sm pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Filter cards..."
            aria-label="Filter cards in deck"
            className="w-32 2xl:w-44 pl-7 pr-sm py-xs rounded-md bg-bg-elevated border border-border-subtle text-text-primary placeholder:text-text-secondary font-body text-body-sm focus:outline-none focus:border-accent-primary focus:ring-0 transition-colors duration-state-change ease-state-change"
          />
        </div>
      </div>

      {/* Right: Import Deck + Export Print PDF */}
      <div className="flex items-center gap-sm shrink-0">
        <input
          ref={fileInputRef}
          type="file"
          accept=".txt,.dec,.mwdeck"
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center justify-center gap-xs px-md py-sm rounded-md bg-transparent border border-border-subtle text-text-primary hover:bg-bg-elevated whitespace-nowrap transition-colors duration-state-change ease-state-change"
        >
          <Upload className="w-4 h-4 text-text-secondary" aria-hidden="true" />
          <span className="font-label text-label-md">Import Deck</span>
        </button>

        <button
          type="button"
          disabled={totalCards === 0}
          onClick={onExportPdf}
          className={`inline-flex items-center justify-center gap-xs px-md py-sm rounded-md whitespace-nowrap transition-colors duration-state-change ease-state-change ${
            totalCards === 0
              ? 'bg-bg-elevated border border-border-subtle text-text-secondary cursor-not-allowed'
              : 'bg-accent-primary text-on-accent-primary hover:bg-accent-hover shadow-sm'
          }`}
        >
          <Printer className="w-4 h-4" aria-hidden="true" />
          <span className="font-label text-label-md">Export Print PDF</span>
        </button>
      </div>
    </header>
  );
};
