import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArtPickerModal } from './components/ArtPickerModal';
import { CenterCanvas, SortMode } from './components/CenterCanvas';
import { LeftSidebar } from './components/LeftSidebar';
import { PdfPreviewModal } from './components/PdfPreviewModal';
import { RightSidebar } from './components/RightSidebar';
import { CategoryFilter, TopNavbar } from './components/TopNavbar';
import { SAMPLE_DECKLIST, SAMPLE_DECK_NAME } from './data/sampleDeck';
import { extractCardImageUrls, fetchDeckCards } from './services/scryfall';
import { DeckCard, PrintSettings, ScryfallPrinting } from './types/mtg';
import { parseDecklist } from './utils/deckParser';
import {
  loadDeckCards,
  loadDeckName,
  loadPrintSettings,
  loadRawDecklist,
  saveDeckCards,
  saveDeckName,
  savePrintSettings,
  saveRawDecklist,
} from './utils/storage';

function mergePreservedArt(
  fetchedCards: DeckCard[],
  existingCards: DeckCard[]
): DeckCard[] {
  const existingByName = new Map<string, DeckCard>();
  for (const card of existingCards) {
    existingByName.set(card.name.trim().toLowerCase(), card);
    if (card.name.includes(' // ')) {
      existingByName.set(
        card.name.split(' // ')[0].trim().toLowerCase(),
        card
      );
    }
  }

  return fetchedCards.map((card) => {
    const prev =
      existingByName.get(card.name.trim().toLowerCase()) ??
      existingByName.get(card.name.split(' // ')[0].trim().toLowerCase());

    if (prev && prev.selectedPrintingId && prev.frontImageUrl) {
      return {
        ...card,
        selectedPrintingId: prev.selectedPrintingId,
        frontImageUrl: prev.frontImageUrl,
        backImageUrl: prev.backImageUrl,
        setCode: prev.setCode || card.setCode,
        collectorNumber: prev.collectorNumber || card.collectorNumber,
      };
    }

    return card;
  });
}

export function App() {
  const [deckName, setDeckName] = useState<string>(() => loadDeckName());
  const [rawDecklist, setRawDecklist] = useState<string>(() => loadRawDecklist());
  const [cards, setCards] = useState<DeckCard[]>(() => loadDeckCards());
  const [printSettings, setPrintSettings] = useState<PrintSettings>(() =>
    loadPrintSettings()
  );
  const [unparsedLines, setUnparsedLines] = useState<string[]>([]);
  const [notFoundCards, setNotFoundCards] = useState<string[]>([]);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [zoomLevel, setZoomLevel] = useState<1 | 2 | 3>(2);
  const [sortMode, setSortMode] = useState<SortMode>('type');
  const [activeArtCardId, setActiveArtCardId] = useState<string | null>(null);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState<boolean>(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveArtCardId(null);
        setIsPdfModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    saveDeckName(deckName);
  }, [deckName]);

  useEffect(() => {
    saveRawDecklist(rawDecklist);
  }, [rawDecklist]);

  useEffect(() => {
    saveDeckCards(cards);
  }, [cards]);

  useEffect(() => {
    savePrintSettings(printSettings);
  }, [printSettings]);

  const syncFromText = useCallback(
    async (text: string, preserveExisting = true) => {
      const parsed = parseDecklist(text);
      setUnparsedLines(parsed.unparsedLines);
      setSyncError(null);

      if (parsed.cards.length === 0) {
        setCards([]);
        setNotFoundCards([]);
        return;
      }

      setIsSyncing(true);
      try {
        const result = await fetchDeckCards(parsed.cards);
        setCards((prev) =>
          preserveExisting ? mergePreservedArt(result.cards, prev) : result.cards
        );
        setNotFoundCards(result.notFound);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Failed to sync deck with Scryfall.';
        setSyncError(message);
      } finally {
        setIsSyncing(false);
      }
    },
    []
  );

  const handleSyncDeck = () => {
    void syncFromText(rawDecklist, true);
  };

  const handleLoadSample = () => {
    setDeckName(SAMPLE_DECK_NAME);
    setRawDecklist(SAMPLE_DECKLIST);
    void syncFromText(SAMPLE_DECKLIST, false);
  };

  const handleClearDeck = () => {
    setDeckName('Untitled Commander Deck');
    setRawDecklist('');
    setCards([]);
    setUnparsedLines([]);
    setNotFoundCards([]);
    setSyncError(null);
  };

  const handleImportText = (text: string, fileName: string) => {
    setRawDecklist(text);
    if (deckName === 'Untitled Commander Deck' && fileName) {
      setDeckName(fileName.replace(/\.[^.]+$/, ''));
    }
    void syncFromText(text, false);
  };

  const handlePasteClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text.trim()) {
        setRawDecklist(text);
        await syncFromText(text, false);
      }
    } catch {
      // Clipboard permission denied or unavailable
    }
  };

  const handleUpdateQuantity = (id: string, delta: number) => {
    setCards((prev) =>
      prev
        .map((card) =>
          card.id === id
            ? { ...card, quantity: Math.max(0, card.quantity + delta) }
            : card
        )
        .filter((card) => card.quantity > 0)
    );
  };

  const handleUpdatePrintSettings = (patch: Partial<PrintSettings>) => {
    setPrintSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleResetArt = () => {
    if (rawDecklist.trim()) {
      void syncFromText(rawDecklist, false);
    } else {
      setCards((prev) =>
        prev.map((card) => ({
          ...card,
          selectedPrintingId: '',
          frontImageUrl: '',
          backImageUrl: undefined,
        }))
      );
    }
  };

  const handleSelectPrinting = (cardId: string, printing: ScryfallPrinting) => {
    const { isDoubleFaced, frontImageUrl, backImageUrl } =
      extractCardImageUrls(printing);

    setCards((prev) =>
      prev.map((card) =>
        card.id === cardId
          ? {
              ...card,
              selectedPrintingId: printing.id,
              frontImageUrl: frontImageUrl || card.frontImageUrl,
              backImageUrl: isDoubleFaced ? backImageUrl : card.backImageUrl,
              setCode: printing.set.toUpperCase(),
              collectorNumber: printing.collector_number,
            }
          : card
      )
    );
    setActiveArtCardId(null);
  };

  const activeArtCard = useMemo(
    () => cards.find((c) => c.id === activeArtCardId) ?? null,
    [cards, activeArtCardId]
  );

  const totalCards = useMemo(
    () => cards.reduce((sum, card) => sum + card.quantity, 0),
    [cards]
  );

  const filteredAndSortedCards = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = cards.filter((card) => {
      if (printSettings.excludeBasicLands && card.isBasicLand) {
        return false;
      }

      if (query && !card.name.toLowerCase().includes(query)) {
        return false;
      }

      const typeLower = card.typeLine.toLowerCase();
      switch (activeFilter) {
        case 'commander':
          return card.isCommander;
        case 'creatures':
          return typeLower.includes('creature');
        case 'lands':
          return card.isBasicLand || typeLower.includes('land');
        case 'spells':
          return (
            !card.isBasicLand &&
            !typeLower.includes('land') &&
            !typeLower.includes('creature')
          );
        case 'dfc':
          return card.isDoubleFaced;
        default:
          return true;
      }
    });

    return [...filtered].sort((a, b) => {
      if (a.isCommander && !b.isCommander) return -1;
      if (!a.isCommander && b.isCommander) return 1;
      if (sortMode === 'name') return a.name.localeCompare(b.name);
      if (sortMode === 'cmc') return a.cmc - b.cmc;
      if (sortMode === 'color') {
        return (a.colorIdentity.join('') || 'Z').localeCompare(
          b.colorIdentity.join('') || 'Z'
        );
      }
      return a.typeLine.localeCompare(b.typeLine);
    });
  }, [cards, printSettings.excludeBasicLands, searchQuery, activeFilter, sortMode]);

  return (
    <div className="min-h-screen flex flex-col bg-bg-canvas text-text-primary">
      <TopNavbar
        deckName={deckName}
        onDeckNameChange={setDeckName}
        totalCards={totalCards}
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onImportFile={handleImportText}
        onExportPdf={() => setIsPdfModalOpen(true)}
      />

      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        <LeftSidebar
          rawDecklist={rawDecklist}
          onRawDecklistChange={setRawDecklist}
          onSyncDeck={handleSyncDeck}
          onClearDeck={handleClearDeck}
          isSyncing={isSyncing}
          cards={cards}
          unparsedLines={unparsedLines}
          notFoundCards={notFoundCards}
          syncError={syncError}
          excludeBasicLands={printSettings.excludeBasicLands}
          onToggleExcludeBasics={() =>
            handleUpdatePrintSettings({
              excludeBasicLands: !printSettings.excludeBasicLands,
            })
          }
        />

        <CenterCanvas
          cards={filteredAndSortedCards}
          zoomLevel={zoomLevel}
          onZoomChange={setZoomLevel}
          sortMode={sortMode}
          onSortChange={setSortMode}
          onLoadSample={handleLoadSample}
          onPasteClipboard={handlePasteClipboard}
          onImportDrop={handleImportText}
          onUpdateQuantity={handleUpdateQuantity}
          onOpenArtPicker={(card) => setActiveArtCardId(card.id)}
          onResetArt={handleResetArt}
        />

        <RightSidebar
          settings={printSettings}
          onUpdateSettings={handleUpdatePrintSettings}
          cards={cards}
        />
      </div>

      <ArtPickerModal
        card={activeArtCard}
        onClose={() => setActiveArtCardId(null)}
        onSelectPrinting={handleSelectPrinting}
      />

      <PdfPreviewModal
        isOpen={isPdfModalOpen}
        onClose={() => setIsPdfModalOpen(false)}
        cards={cards}
        settings={printSettings}
        deckName={deckName}
      />
    </div>
  );
}

export default App;
