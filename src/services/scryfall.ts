import { DeckCard, ScryfallPrinting } from '../types/mtg';
import { ParsedDeckLine } from '../utils/deckParser';
import { getCachedCards, setCachedCards } from './cache';

const SCRYFALL_API_BASE = 'https://api.scryfall.com';
const COLLECTION_BATCH_SIZE = 75;
const RATE_LIMIT_DELAY_MS = 100;

const DFC_LAYOUTS = new Set([
  'transform',
  'modal_dfc',
  'reversible_card',
  'meld',
]);

interface ScryfallCollectionResponse {
  data: ScryfallPrinting[];
  not_found?: Array<{ name?: string; set?: string; collector_number?: string }>;
}

interface ScryfallSearchResponse {
  data: ScryfallPrinting[];
  has_more: boolean;
  next_page?: string;
}

export interface FetchDeckCardsResult {
  cards: DeckCard[];
  notFound: string[];
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function extractCardImageUrls(card: ScryfallPrinting): {
  isDoubleFaced: boolean;
  frontImageUrl: string;
  backImageUrl?: string;
} {
  const faces = card.card_faces;
  const hasTwoFaceImages =
    Array.isArray(faces) &&
    faces.length >= 2 &&
    Boolean(faces[0]?.image_uris?.png || faces[0]?.image_uris?.large) &&
    Boolean(faces[1]?.image_uris?.png || faces[1]?.image_uris?.large);

  if (DFC_LAYOUTS.has(card.layout) || hasTwoFaceImages) {
    const front =
      faces?.[0]?.image_uris?.png ??
      faces?.[0]?.image_uris?.large ??
      card.image_uris?.png ??
      card.image_uris?.large ??
      '';
    const back =
      faces?.[1]?.image_uris?.png ??
      faces?.[1]?.image_uris?.large ??
      undefined;

    return {
      isDoubleFaced: Boolean(back),
      frontImageUrl: front,
      backImageUrl: back,
    };
  }

  // Single-faced, split, flip, or adventure cards
  const front =
    card.image_uris?.png ??
    card.image_uris?.large ??
    faces?.[0]?.image_uris?.png ??
    faces?.[0]?.image_uris?.large ??
    '';

  return {
    isDoubleFaced: false,
    frontImageUrl: front,
    backImageUrl: undefined,
  };
}

function toDeckCard(
  line: ParsedDeckLine,
  scryfall: ScryfallPrinting,
  index: number
): DeckCard {
  const { isDoubleFaced, frontImageUrl, backImageUrl } =
    extractCardImageUrls(scryfall);

  const manaCost =
    scryfall.mana_cost ?? scryfall.card_faces?.[0]?.mana_cost ?? '';
  const typeLine =
    scryfall.type_line ?? scryfall.card_faces?.[0]?.type_line ?? '';

  return {
    id: `${scryfall.id}-${index}`,
    name: scryfall.name,
    quantity: line.quantity,
    isCommander: line.isCommander,
    isBasicLand: line.isBasicLand,
    isDoubleFaced,
    selectedPrintingId: scryfall.id,
    frontImageUrl,
    backImageUrl,
    setCode: scryfall.set.toUpperCase(),
    collectorNumber: scryfall.collector_number,
    manaCost,
    cmc: scryfall.cmc ?? 0,
    typeLine,
    colorIdentity: scryfall.color_identity ?? [],
  };
}

export async function fetchDeckCards(
  parsedLines: ParsedDeckLine[]
): Promise<FetchDeckCardsResult> {
  if (parsedLines.length === 0) {
    return { cards: [], notFound: [] };
  }

  // Deduplicate card names while preserving first-seen casing
  const uniqueNamesMap = new Map<string, string>();
  for (const line of parsedLines) {
    const key = line.name.trim().toLowerCase();
    if (key && !uniqueNamesMap.has(key)) {
      uniqueNamesMap.set(key, line.name.trim());
    }
  }

  const uniqueKeys = Array.from(uniqueNamesMap.keys());
  const resolvedMap = await getCachedCards(uniqueKeys);

  // Determine which unique names still need to be fetched from Scryfall
  const uncachedNames: string[] = [];
  for (const [key, originalName] of uniqueNamesMap.entries()) {
    if (!resolvedMap.has(key)) {
      uncachedNames.push(originalName);
    }
  }

  const notFoundSet = new Set<string>();
  const toCache: Array<[string, ScryfallPrinting]> = [];

  for (let i = 0; i < uncachedNames.length; i += COLLECTION_BATCH_SIZE) {
    if (i > 0) {
      await sleep(RATE_LIMIT_DELAY_MS);
    }

    const batch = uncachedNames.slice(i, i + COLLECTION_BATCH_SIZE);
    const response = await fetch(`${SCRYFALL_API_BASE}/cards/collection`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        identifiers: batch.map((name) => ({ name })),
      }),
    });

    if (!response.ok) {
      throw new Error(
        `Scryfall collection request failed with status ${response.status}`
      );
    }

    const payload = (await response.json()) as ScryfallCollectionResponse;

    for (const card of payload.data ?? []) {
      const fullKey = card.name.trim().toLowerCase();
      resolvedMap.set(fullKey, card);
      toCache.push([fullKey, card]);

      // Also index DFCs / split cards by their front-face name
      if (card.name.includes(' // ')) {
        const frontKey = card.name.split(' // ')[0].trim().toLowerCase();
        if (!resolvedMap.has(frontKey)) {
          resolvedMap.set(frontKey, card);
        }
        toCache.push([frontKey, card]);
      }
    }

    for (const missing of payload.not_found ?? []) {
      if (missing.name) {
        notFoundSet.add(missing.name);
      }
    }
  }

  if (toCache.length > 0) {
    await setCachedCards(toCache);
  }

  const cards: DeckCard[] = [];
  const notFound: string[] = [];
  const reportedMissing = new Set<string>();

  parsedLines.forEach((line, index) => {
    const key = line.name.trim().toLowerCase();
    const scryfall = resolvedMap.get(key);
    if (scryfall) {
      cards.push(toDeckCard(line, scryfall, index));
    } else if (notFoundSet.has(line.name) || !reportedMissing.has(key)) {
      reportedMissing.add(key);
      notFound.push(line.name);
    }
  });

  return { cards, notFound };
}

export async function fetchCardPrintings(
  cardName: string
): Promise<ScryfallPrinting[]> {
  const query = `!"${cardName.trim()}"`;
  const params = new URLSearchParams({
    q: query,
    unique: 'prints',
    include_extras: 'true',
  });

  let nextUrl: string | undefined = `${SCRYFALL_API_BASE}/cards/search?${params.toString()}`;
  const printings: ScryfallPrinting[] = [];
  let pageIndex = 0;

  while (nextUrl) {
    if (pageIndex > 0) {
      await sleep(RATE_LIMIT_DELAY_MS);
    }

    const response = await fetch(nextUrl);
    if (response.status === 404) {
      break;
    }
    if (!response.ok) {
      throw new Error(
        `Scryfall printings search failed with status ${response.status}`
      );
    }

    const payload = (await response.json()) as ScryfallSearchResponse;
    printings.push(...(payload.data ?? []));

    nextUrl = payload.has_more ? payload.next_page : undefined;
    pageIndex += 1;
  }

  return printings;
}
