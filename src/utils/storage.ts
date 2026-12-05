import { DeckCard, PrintSettings } from '../types/mtg';

const STORAGE_KEYS = {
  DECK_NAME: 'proxyforge_deck_name',
  RAW_DECKLIST: 'proxyforge_raw_decklist',
  DECK_CARDS: 'proxyforge_deck_cards',
  PRINT_SETTINGS: 'proxyforge_print_settings',
} as const;

export const DEFAULT_PRINT_SETTINGS: PrintSettings = {
  paperSize: 'letter',
  cardGapMm: 1,
  showCropMarks: true,
  cropMarkColor: '#000000',
  includeDfcBacks: true,
  excludeBasicLands: false,
};

export function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota or private-browsing storage errors
  }
}

export function loadDeckName(): string {
  return loadFromStorage<string>(STORAGE_KEYS.DECK_NAME, 'Untitled Commander Deck');
}

export function saveDeckName(name: string): void {
  saveToStorage(STORAGE_KEYS.DECK_NAME, name);
}

export function loadRawDecklist(): string {
  return loadFromStorage<string>(STORAGE_KEYS.RAW_DECKLIST, '');
}

export function saveRawDecklist(raw: string): void {
  saveToStorage(STORAGE_KEYS.RAW_DECKLIST, raw);
}

export function loadDeckCards(): DeckCard[] {
  return loadFromStorage<DeckCard[]>(STORAGE_KEYS.DECK_CARDS, []);
}

export function saveDeckCards(cards: DeckCard[]): void {
  saveToStorage(STORAGE_KEYS.DECK_CARDS, cards);
}

export function loadPrintSettings(): PrintSettings {
  return {
    ...DEFAULT_PRINT_SETTINGS,
    ...loadFromStorage<Partial<PrintSettings>>(STORAGE_KEYS.PRINT_SETTINGS, {}),
  };
}

export function savePrintSettings(settings: PrintSettings): void {
  saveToStorage(STORAGE_KEYS.PRINT_SETTINGS, settings);
}
