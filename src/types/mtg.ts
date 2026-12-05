export interface DeckCard {
  id: string;                  // Unique entry ID in deck
  name: string;                // Canonical Oracle name
  quantity: number;            // 1 for singleton EDH, 1-99 for basics
  isCommander: boolean;
  isBasicLand: boolean;
  isDoubleFaced: boolean;
  selectedPrintingId: string;  // Scryfall UUID of chosen art
  frontImageUrl: string;       // High-res PNG URL (745x1040)
  backImageUrl?: string;       // High-res PNG URL for DFC back face
  setCode: string;
  collectorNumber: string;
  manaCost: string;
  cmc: number;
  typeLine: string;
  colorIdentity: string[];
}

export interface ScryfallImageUris {
  small?: string;
  normal?: string;
  large?: string;
  png?: string;
  art_crop?: string;
  border_crop?: string;
}

export interface ScryfallCardFace {
  name: string;
  mana_cost?: string;
  type_line?: string;
  oracle_text?: string;
  image_uris?: ScryfallImageUris;
}

export interface ScryfallPrinting {
  id: string;
  oracle_id?: string;
  name: string;
  set: string;
  set_name: string;
  collector_number: string;
  mana_cost?: string;
  cmc: number;
  type_line: string;
  color_identity: string[];
  layout: string;
  artist?: string;
  rarity?: string;
  frame?: string;
  frame_effects?: string[];
  border_color?: string;
  full_art?: boolean;
  promo?: boolean;
  image_uris?: ScryfallImageUris;
  card_faces?: ScryfallCardFace[];
}

export interface PrintSettings {
  paperSize: 'letter' | 'a4';  // letter: 215.9x279.4mm, a4: 210x297mm
  cardGapMm: 0 | 1 | 2;
  showCropMarks: boolean;
  cropMarkColor: '#000000' | '#888888';
  includeDfcBacks: boolean;
  excludeBasicLands: boolean;
}
