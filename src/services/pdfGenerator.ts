import { jsPDF } from 'jspdf';
import { DeckCard, PrintSettings } from '../types/mtg';
import { fetchAndCacheImage } from './cache';

export const CARD_W_MM = 63;
export const CARD_H_MM = 88;
export const GRID_COLS = 3;
export const GRID_ROWS = 3;
export const CARDS_PER_PAGE = GRID_COLS * GRID_ROWS;

const PAPER_DIMENSIONS_MM: Record<PrintSettings['paperSize'], { width: number; height: number }> = {
  letter: { width: 215.9, height: 279.4 },
  a4: { width: 210, height: 297 },
};

export interface PrintableFace {
  name: string;
  imageUrl: string;
  face: 'front' | 'back';
  setCode: string;
  collectorNumber: string;
}

export interface PdfGenerationResult {
  blob: Blob;
  filename: string;
  totalFaces: number;
  pageCount: number;
}

export function buildPrintableFaces(
  cards: DeckCard[],
  settings: PrintSettings
): PrintableFace[] {
  const faces: PrintableFace[] = [];

  for (const card of cards) {
    if (settings.excludeBasicLands && card.isBasicLand) {
      continue;
    }

    for (let i = 0; i < card.quantity; i++) {
      if (card.frontImageUrl) {
        faces.push({
          name: card.name,
          imageUrl: card.frontImageUrl,
          face: 'front',
          setCode: card.setCode,
          collectorNumber: card.collectorNumber,
        });
      }

      if (card.isDoubleFaced && settings.includeDfcBacks && card.backImageUrl) {
        faces.push({
          name: `${card.name} (Back)`,
          imageUrl: card.backImageUrl,
          face: 'back',
          setCode: card.setCode,
          collectorNumber: card.collectorNumber,
        });
      }
    }
  }

  return faces;
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to convert image blob to data URL.'));
      }
    };
    reader.onerror = () => reject(new Error('FileReader error while reading image blob.'));
    reader.readAsDataURL(blob);
  });
}

function drawCropMarks(
  doc: jsPDF,
  pageWidth: number,
  pageHeight: number,
  marginX: number,
  marginY: number,
  gridWidth: number,
  gridHeight: number,
  gapMm: number,
  color: PrintSettings['cropMarkColor']
): void {
  doc.setLineWidth(0.15);
  doc.setDrawColor(color);

  const xCoords = new Set<number>();
  for (let col = 0; col < GRID_COLS; col++) {
    const startX = marginX + col * (CARD_W_MM + gapMm);
    xCoords.add(startX);
    xCoords.add(startX + CARD_W_MM);
  }

  const yCoords = new Set<number>();
  for (let row = 0; row < GRID_ROWS; row++) {
    const startY = marginY + row * (CARD_H_MM + gapMm);
    yCoords.add(startY);
    yCoords.add(startY + CARD_H_MM);
  }

  for (const x of xCoords) {
    doc.line(x, 0, x, marginY);
    doc.line(x, marginY + gridHeight, x, pageHeight);
  }

  for (const y of yCoords) {
    doc.line(0, y, marginX, y);
    doc.line(marginX + gridWidth, y, pageWidth, y);
  }
}

export async function generatePrintPdf(
  cards: DeckCard[],
  settings: PrintSettings,
  deckName: string,
  onProgress?: (current: number, total: number) => void
): Promise<PdfGenerationResult> {
  const faces = buildPrintableFaces(cards, settings);
  const totalFaces = faces.length;

  if (totalFaces === 0) {
    throw new Error('No printable card faces with artwork are available.');
  }

  onProgress?.(0, totalFaces);

  const { width: pageWidth, height: pageHeight } =
    PAPER_DIMENSIONS_MM[settings.paperSize];
  const gap = settings.cardGapMm;

  const gridWidth = GRID_COLS * CARD_W_MM + (GRID_COLS - 1) * gap;
  const gridHeight = GRID_ROWS * CARD_H_MM + (GRID_ROWS - 1) * gap;
  const marginX = (pageWidth - gridWidth) / 2;
  const marginY = (pageHeight - gridHeight) / 2;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: settings.paperSize,
  });

  const dataUrlCache = new Map<string, string>();
  const pageCount = Math.ceil(totalFaces / CARDS_PER_PAGE);

  for (let i = 0; i < totalFaces; i++) {
    const slotIndex = i % CARDS_PER_PAGE;

    if (i > 0 && slotIndex === 0) {
      doc.addPage(settings.paperSize, 'portrait');
    }

    if (slotIndex === 0 && settings.showCropMarks) {
      drawCropMarks(
        doc,
        pageWidth,
        pageHeight,
        marginX,
        marginY,
        gridWidth,
        gridHeight,
        gap,
        settings.cropMarkColor
      );
    }

    const face = faces[i];
    let dataUrl = dataUrlCache.get(face.imageUrl);
    if (!dataUrl) {
      const blob = await fetchAndCacheImage(face.imageUrl);
      dataUrl = await blobToDataUrl(blob);
      dataUrlCache.set(face.imageUrl, dataUrl);
    }

    const col = slotIndex % GRID_COLS;
    const row = Math.floor(slotIndex / GRID_COLS);
    const x = marginX + col * (CARD_W_MM + gap);
    const y = marginY + row * (CARD_H_MM + gap);

    doc.addImage(dataUrl, 'PNG', x, y, CARD_W_MM, CARD_H_MM, undefined, 'FAST');
    onProgress?.(i + 1, totalFaces);
  }

  const safeName =
    deckName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'proxyforge-deck';

  const blob = doc.output('blob');
  return {
    blob,
    filename: `${safeName}-proxies.pdf`,
    totalFaces,
    pageCount,
  };
}
