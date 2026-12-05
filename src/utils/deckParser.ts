export interface ParsedDeckLine {
  name: string;
  quantity: number;
  setCode?: string;
  collectorNumber?: string;
  isCommander: boolean;
  isBasicLand: boolean;
  rawLine: string;
}

export interface ParseDeckResult {
  cards: ParsedDeckLine[];
  sideboard: ParsedDeckLine[];
  unparsedLines: string[];
  totalCount: number;
}

const BASIC_LAND_NAMES = new Set([
  'plains',
  'island',
  'swamp',
  'mountain',
  'forest',
  'wastes',
  'snow-covered plains',
  'snow-covered island',
  'snow-covered swamp',
  'snow-covered mountain',
  'snow-covered forest',
  'snow-covered wastes',
]);

type SectionType = 'commander' | 'deck' | 'sideboard' | 'maybeboard';

const SECTION_HEADER_RE = /^(commander|deck|mainboard|sideboard|maybeboard)\s*:?\s*$/i;

// Matches:
// 1 Sol Ring
// 1x Sol Ring (CMM) 410
// 1 Sol Ring [CMM] *F*
// 1 Atraxa, Praetors' Voice (2XM) 190 *CMDR*
// 1 Valki, God of Lies // Tibalt, Cosmic Impostor (KHM) 114
const CARD_LINE_RE =
  /^(\d+)x?\s+(.+?)(?:\s+[\(\[]([A-Za-z0-9]+)[\)\]]\s*([A-Za-z0-9-]+)?)?(?:\s+\*(?:F|CMDR|E)\*)*\s*$/i;

export function isBasicLandName(name: string): boolean {
  return BASIC_LAND_NAMES.has(name.trim().toLowerCase());
}

export function parseDecklist(rawText: string): ParseDeckResult {
  const lines = rawText.split(/\r?\n/);
  const cards: ParsedDeckLine[] = [];
  const sideboard: ParsedDeckLine[] = [];
  const unparsedLines: string[] = [];

  let currentSection: SectionType = 'deck';
  let sawCommanderHeader = false;
  let sawExplicitCommanderTag = false;

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      if (currentSection === 'commander') {
        currentSection = 'deck';
      }
      continue;
    }
    if (trimmed.startsWith('//') || trimmed.startsWith('#')) {
      continue;
    }

    const headerMatch = trimmed.match(SECTION_HEADER_RE);
    if (headerMatch) {
      const section = headerMatch[1].toLowerCase();
      if (section === 'commander') {
        currentSection = 'commander';
        sawCommanderHeader = true;
      } else if (section === 'sideboard') {
        currentSection = 'sideboard';
      } else if (section === 'maybeboard') {
        currentSection = 'maybeboard';
      } else {
        currentSection = 'deck';
      }
      continue;
    }

    const hasCmdrTag = /\*CMDR\*/i.test(trimmed);
    const cleanedForMatch = trimmed.replace(/\s+\*(?:F|CMDR|E)\*/gi, '').trim();
    const match = cleanedForMatch.match(CARD_LINE_RE);

    if (!match) {
      unparsedLines.push(trimmed);
      continue;
    }

    const quantity = parseInt(match[1], 10);
    const name = match[2].trim();
    const setCode = match[3] ? match[3].toUpperCase() : undefined;
    const collectorNumber = match[4] ? match[4].trim() : undefined;

    if (!Number.isFinite(quantity) || quantity <= 0 || !name) {
      unparsedLines.push(trimmed);
      continue;
    }

    if (hasCmdrTag) {
      sawExplicitCommanderTag = true;
    }

    const isCommander = currentSection === 'commander' || hasCmdrTag;
    const entry: ParsedDeckLine = {
      name,
      quantity,
      setCode,
      collectorNumber,
      isCommander,
      isBasicLand: isBasicLandName(name),
      rawLine: trimmed,
    };

    if (currentSection === 'sideboard' || currentSection === 'maybeboard') {
      sideboard.push(entry);
    } else {
      cards.push(entry);
    }
  }

  // If no Commander: header or *CMDR* tag was present, auto-flag the first mainboard card
  if (!sawCommanderHeader && !sawExplicitCommanderTag && cards.length > 0) {
    cards[0] = { ...cards[0], isCommander: true };
  }

  const totalCount = cards.reduce((sum, card) => sum + card.quantity, 0);

  return {
    cards,
    sideboard,
    unparsedLines,
    totalCount,
  };
}
