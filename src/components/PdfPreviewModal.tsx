import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Printer,
  X,
} from 'lucide-react';
import {
  buildPrintableFaces,
  CARDS_PER_PAGE,
  generatePrintPdf,
} from '../services/pdfGenerator';
import { DeckCard, PrintSettings } from '../types/mtg';

interface PdfPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  cards: DeckCard[];
  settings: PrintSettings;
  deckName: string;
}

export const PdfPreviewModal: React.FC<PdfPreviewModalProps> = ({
  isOpen,
  onClose,
  cards,
  settings,
  deckName,
}) => {
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [progress, setProgress] = useState<{ current: number; total: number }>({
    current: 0,
    total: 0,
  });
  const [exportError, setExportError] = useState<string | null>(null);
  const [exportSuccess, setExportSuccess] = useState<string | null>(null);

  const faces = useMemo(
    () => buildPrintableFaces(cards, settings),
    [cards, settings]
  );

  const totalPages = Math.max(1, Math.ceil(faces.length / CARDS_PER_PAGE));

  useEffect(() => {
    if (isOpen) {
      setCurrentPage(1);
      setExportError(null);
      setExportSuccess(null);
      setProgress({ current: 0, total: faces.length });
    }
  }, [isOpen, faces.length]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  if (!isOpen) return null;

  const pageStartIndex = (currentPage - 1) * CARDS_PER_PAGE;
  const pageFaces = faces.slice(
    pageStartIndex,
    pageStartIndex + CARDS_PER_PAGE
  );

  const handleDownload = async () => {
    setIsGenerating(true);
    setExportError(null);
    setExportSuccess(null);

    try {
      const result = await generatePrintPdf(
        cards,
        settings,
        deckName,
        (current, total) => {
          setProgress({ current, total });
        }
      );

      const url = URL.createObjectURL(result.blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = result.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1000);

      setExportSuccess(
        `Exported ${result.filename} (${result.totalFaces} faces across ${result.pageCount} pages)`
      );
    } catch (err) {
      setExportError(
        err instanceof Error ? err.message : 'Failed to generate PDF.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const progressPct =
    progress.total > 0
      ? Math.round((progress.current / progress.total) * 100)
      : 0;

  const paperLabel =
    settings.paperSize === 'a4'
      ? 'A4 (210mm × 297mm)'
      : 'US Letter (215.9mm × 279.4mm)';

  const gapStyle =
    settings.cardGapMm === 0
      ? '0px'
      : settings.cardGapMm === 1
      ? '3px'
      : '6px';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isGenerating) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 bg-bg-canvas/80 backdrop-blur-md flex items-center justify-center p-xl"
    >
      <div className="w-full max-w-[820px] max-h-[90vh] bg-bg-surface border border-border-subtle rounded-lg flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <header className="shrink-0 bg-bg-surface border-b border-border-subtle px-xl py-lg flex items-center justify-between gap-md">
          <div className="flex flex-col gap-xs">
            <div className="flex items-center gap-sm">
              <Printer className="w-4 h-4 text-on-accent-soft" aria-hidden="true" />
              <h2
                id="pdf-modal-title"
                className="font-title text-title-md text-text-primary"
              >
                Print Preview &amp; PDF Export
              </h2>
            </div>
            <p className="font-mono text-mono-sm text-text-secondary tabular-nums">
              {paperLabel} · 63mm × 88mm (100% Scale) · {settings.cardGapMm}mm Gap ·{' '}
              {faces.length} Faces ({totalPages}{' '}
              {totalPages === 1 ? 'Page' : 'Pages'})
            </p>
          </div>

          <button
            type="button"
            disabled={isGenerating}
            onClick={onClose}
            aria-label="Close Print Preview"
            className="w-8 h-8 rounded-md bg-bg-elevated border border-border-subtle text-text-secondary hover:text-text-primary hover:border-accent-hover disabled:opacity-50 flex items-center justify-center transition-colors duration-state-change"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </header>

        {/* Preview Sheet Area */}
        <div className="flex-1 overflow-y-auto p-xl bg-bg-canvas flex flex-col items-center justify-center gap-lg">
          {faces.length === 0 ? (
            <div className="rounded-md bg-bg-surface border border-border-subtle px-xl py-lg text-center">
              <p className="font-body text-body-md text-text-secondary">
                No resolved card artwork to print. Sync your deck with Scryfall first.
              </p>
            </div>
          ) : (
            <>
              {/* Paper Sheet Wireframe */}
              <div
                className={`relative w-full max-w-[400px] bg-paper-white rounded-sm shadow-2xl p-6 flex items-center justify-center ${
                  settings.paperSize === 'a4'
                    ? 'aspect-[210/297]'
                    : 'aspect-[215.9/279.4]'
                }`}
              >
                {/* Outer Margin Crop Marks */}
                {settings.showCropMarks && (
                  <>
                    <span
                      className="absolute top-2 left-2 w-3 h-3 border-t border-l"
                      style={{ borderColor: settings.cropMarkColor }}
                    />
                    <span
                      className="absolute top-2 right-2 w-3 h-3 border-t border-r"
                      style={{ borderColor: settings.cropMarkColor }}
                    />
                    <span
                      className="absolute bottom-2 left-2 w-3 h-3 border-b border-l"
                      style={{ borderColor: settings.cropMarkColor }}
                    />
                    <span
                      className="absolute bottom-2 right-2 w-3 h-3 border-b border-r"
                      style={{ borderColor: settings.cropMarkColor }}
                    />
                  </>
                )}

                <div
                  className="grid grid-cols-3 grid-rows-3 w-full h-full"
                  style={{ gap: gapStyle }}
                >
                  {Array.from({ length: CARDS_PER_PAGE }).map((_, slotIdx) => {
                    const face = pageFaces[slotIdx];
                    if (!face) {
                      return (
                        <div
                          key={slotIdx}
                          className="aspect-[63/88] border border-dashed border-slate-300 rounded-[2px]"
                        />
                      );
                    }
                    return (
                      <div
                        key={`${slotIdx}-${face.name}`}
                        className="aspect-[63/88] overflow-hidden bg-slate-900"
                      >
                        <img
                          src={face.imageUrl}
                          alt={face.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Pagination Controls */}
              <div className="flex items-center gap-md">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  aria-label="Previous Page"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-bg-elevated border border-border-subtle text-text-primary hover:border-accent-hover disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-state-change"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <span className="font-mono text-mono-sm text-text-primary tabular-nums">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  aria-label="Next Page"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-bg-elevated border border-border-subtle text-text-primary hover:border-accent-hover disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-state-change"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </>
          )}
        </div>

        {/* Footer: Progress Bar, Status, and Download Button */}
        <footer className="shrink-0 bg-bg-surface border-t border-border-subtle px-xl py-lg flex flex-col gap-md">
          {isGenerating && (
            <div className="flex flex-col gap-xs">
              <div className="flex items-center justify-between font-mono text-mono-sm text-text-secondary tabular-nums">
                <span>Rendering 1:1 63mm × 88mm Print Sheet...</span>
                <span>
                  {progress.current} / {progress.total} ({progressPct}%)
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-bg-canvas border border-border-subtle overflow-hidden">
                <div
                  className="h-full bg-accent-primary transition-all duration-150 ease-out"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}

          {exportError && (
            <div className="rounded-md bg-status-danger/15 border border-status-danger px-md py-sm flex items-center gap-sm text-status-danger font-body text-body-sm">
              <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{exportError}</span>
            </div>
          )}

          {exportSuccess && (
            <div className="rounded-md bg-status-success/15 border border-status-success px-md py-sm flex items-center gap-sm text-status-success font-body text-body-sm">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{exportSuccess}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-md">
            <button
              type="button"
              disabled={isGenerating}
              onClick={onClose}
              className="px-lg py-sm rounded-md bg-bg-elevated border border-border-subtle text-text-primary hover:border-accent-hover disabled:opacity-50 font-label text-label-md transition-colors duration-state-change"
            >
              Close
            </button>
            <button
              type="button"
              disabled={isGenerating || faces.length === 0}
              onClick={() => void handleDownload()}
              className="inline-flex items-center gap-xs px-lg py-sm rounded-md bg-accent-primary text-on-accent-primary hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed font-label text-label-lg transition-colors duration-state-change shadow-sm"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>
                {isGenerating ? 'Generating PDF...' : 'Download Print PDF'}
              </span>
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
};
