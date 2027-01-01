import { KERF } from '../constants';
import type { Sku } from '../catalog/prices';
import type { CutMaterial, Part } from '../types';
import type { Labeler } from './labels';

export interface Cut {
  /** Written on the piece, in the cut list and in the cutting diagrams, such as A3. */
  label: string;
  name: string;
  material: CutMaterial;
  /** Finished length, rounded down to 1/16 in. */
  length: number;
  partIds: string[];
  note?: string;
}

export interface CutLine extends Omit<Cut, 'partIds'> {
  qty: number;
  partIds: string[];
}

export interface Board {
  sku: Sku;
  length: number;
  cuts: Cut[];
  offcut: number;
}

/** Stock lengths in inches, shortest first. */
const STOCK: Record<CutMaterial, readonly { length: number; sku: Sku }[]> = {
  'SPF-2x3': [{ length: 96, sku: 'SPF-2x3x8' }],
  'SPF-2x4': [
    { length: 96, sku: 'SPF-2x4x8' },
    { length: 120, sku: 'SPF-2x4x10' },
  ],
  'SPF-2x6': [
    { length: 96, sku: 'SPF-2x6x8' },
    { length: 120, sku: 'SPF-2x6x10' },
  ],
  'PT-2x4': [{ length: 96, sku: 'PT-2x4x8' }],
  'PT-4x4': [
    { length: 96, sku: 'PT-4x4x8' },
    { length: 120, sku: 'PT-4x4x10' },
  ],
  'PINE-1x4': [{ length: 96, sku: 'PINE-1x4x8' }],
  'PINE-1x2': [{ length: 96, sku: 'PINE-1x2x8' }],
  'T111-19/32': [{ length: 96, sku: 'T111-19/32' }],
};

const EPSILON = 1e-6;
export const toSixteenth = (inches: number) => Math.floor(inches * 16 + EPSILON) / 16;

export function cutsFrom(parts: readonly Part[], label: Labeler): Cut[] {
  const cuts: Cut[] = [];
  const blanks = new Map<string, Cut>();
  for (const part of parts) {
    const { source } = part;
    if (source.kind !== 'cut' && source.kind !== 'blank') continue;
    const existing = source.kind === 'blank' ? blanks.get(source.id) : undefined;
    if (existing) {
      existing.partIds.push(part.id);
      continue;
    }
    const name = source.kind === 'blank' ? source.name : part.name;
    const length = toSixteenth(source.length);
    const cut: Cut = {
      label: label(part.material, `${name}|${length}`),
      name,
      material: part.material as CutMaterial,
      length,
      partIds: [part.id],
      ...(part.note ? { note: part.note } : {}),
    };
    if (source.kind === 'blank') blanks.set(source.id, cut);
    cuts.push(cut);
  }
  return cuts;
}

/** Identical cuts merged for display, in build order. */
export function cutList(cuts: readonly Cut[]): CutLine[] {
  const lines = new Map<string, CutLine>();
  for (const cut of cuts) {
    const line = lines.get(cut.label);
    if (line) {
      line.qty += 1;
      line.partIds.push(...cut.partIds);
      if (cut.note) line.note ??= cut.note;
    } else lines.set(cut.label, { ...cut, partIds: [...cut.partIds], qty: 1 });
  }
  return [...lines.values()];
}

/** First-fit decreasing: longest cut first, into the first board with room (PRD section 8.2). */
export function packBoards(cuts: readonly Cut[]): Board[] {
  const boards: Board[] = [];
  for (const material of Object.keys(STOCK) as CutMaterial[]) {
    const open: Board[] = [];
    const sorted = cuts.filter((c) => c.material === material).sort((a, b) => b.length - a.length);
    for (const cut of sorted) {
      const needs = cut.length + KERF;
      const board = open.find((b) => b.offcut >= needs - EPSILON);
      if (board) {
        board.cuts.push(cut);
        board.offcut -= needs;
        continue;
      }
      const stock = STOCK[material].find((s) => s.length >= cut.length);
      if (!stock) throw new Error(`No ${material} stock is long enough for ${cut.length} in.`);
      open.push({ ...stock, cuts: [cut], offcut: stock.length - cut.length });
    }
    boards.push(...open);
  }
  return boards;
}
