import type { Sku } from '../catalog/prices';
import { KERF } from '../constants';
import type { Material, Part, Prism } from '../types';
import { toSixteenth } from './cuts';
import type { Labeler } from './labels';

/** Width across the coop first, then the other way. Inches. */
export type Size = readonly [number, number];

export interface Piece {
  label: string;
  name: string;
  material: Material;
  size: Size;
  /** Cut out of a siding sheet after it is on the wall, so it uses no stock. */
  cutOut: boolean;
  partId: string;
}

export interface PieceLine extends Omit<Piece, 'partId'> {
  qty: number;
  partIds: string[];
}

export interface Sheet {
  sku: Sku;
  /** Positions are from the sheet's corner, with `along` on its 8 ft side. */
  pieces: { piece: Piece; along: number; across: number; size: Size }[];
}

export const SHEET: Size = [96, 48];
const PLYWOOD = ['PLY-23/32', 'CDX-15/32'] as const satisfies readonly (Material & Sku)[];
/** Flat goods worth giving a size for. Mesh is cut to fit on the coop. */
const FLAT = new Set<Material>([...PLYWOOD, 'T111-19/32', 'METAL', 'PVC', 'VINYL']);
const EPSILON = 1e-6;

/** Face size of a flat part, measured along its slope. */
export function flatSize(shape: Prism): Size {
  const { profile, from, to } = shape;
  const spread = (i: 0 | 1) => {
    const values = profile.map((p) => p[i]);
    return Math.max(...values) - Math.min(...values);
  };
  if (to - from < 1) return [toSixteenth(spread(0)), toSixteenth(spread(1))];
  const edges = profile.map((p, i) => {
    const next = profile[(i + 1) % profile.length]!;
    return Math.hypot(next[0] - p[0], next[1] - p[1]);
  });
  return [toSixteenth(to - from), toSixteenth(Math.max(...edges))];
}

/** Flat parts that are not cut to length from a board: plywood, roof panels, vinyl, cut-outs. */
export const piecesFrom = (parts: readonly Part[], label: Labeler): Piece[] =>
  parts.filter(isFlatPiece).map(({ id, name, material, shape, source }) => {
    const size = flatSize(shape);
    return {
      label: label(material, `${name}|${size.join('x')}`),
      name,
      material,
      size,
      cutOut: source.kind === 'cut-out',
      partId: id,
    };
  });

export const isFlatPiece = ({ material, source }: Part) =>
  FLAT.has(material) && (source.kind === 'item' || source.kind === 'cut-out');

/** Identical pieces merged for display, in build order. */
export function pieceList(pieces: readonly Piece[]): PieceLine[] {
  const lines = new Map<string, PieceLine>();
  for (const { partId, ...piece } of pieces) {
    const line = lines.get(piece.label);
    if (line) {
      line.qty += 1;
      line.partIds.push(partId);
    } else lines.set(piece.label, { ...piece, qty: 1, partIds: [partId] });
  }
  return [...lines.values()];
}

/** Lays plywood pieces out on 4x8 sheets using straight, edge-to-edge cuts. */
export function packSheets(pieces: readonly Piece[]): Sheet[] {
  return PLYWOOD.flatMap((material) => {
    const mine = pieces.filter((p) => p.material === material);
    if (!mine.length) return [];
    const longest = (p: Piece) => Math.max(...p.size);
    const area = (p: Piece) => p.size[0] * p.size[1];
    const orders: ((a: Piece, b: Piece) => number)[] = [
      (a, b) => area(b) - area(a),
      (a, b) => longest(b) - longest(a) || area(b) - area(a),
      (a, b) => Math.min(...b.size) - Math.min(...a.size) || area(b) - area(a),
    ];
    const tries = orders.flatMap((order) =>
      [true, false].map((splitLong) => pack(material, [...mine].sort(order), splitLong)),
    );
    return tries.reduce((best, next) => (next.length < best.length ? next : best));
  });
}

interface Space {
  sheet: Sheet;
  along: number;
  across: number;
  size: Size;
}

function pack(sku: Sku, pieces: readonly Piece[], splitLong: boolean): Sheet[] {
  const sheets: Sheet[] = [];
  const spaces: Space[] = [];
  for (const piece of pieces) {
    const [w, h] = piece.size;
    // Roof sheathing is strongest along the sheet's 8 ft side, which must cross the rafters.
    const turns: Size[] =
      piece.name === 'Roof sheathing'
        ? [[w, h]]
        : [
            [w, h],
            [h, w],
          ];
    const find = () => {
      let best: { space: Space; size: Size; spare: number } | undefined;
      for (const space of spaces)
        for (const size of turns) {
          const spare = Math.min(space.size[0] - size[0], space.size[1] - size[1]);
          if (spare < -EPSILON) continue;
          if (!best || spare < best.spare) best = { space, size, spare };
        }
      return best;
    };
    let spot = find();
    if (!spot) {
      const sheet: Sheet = { sku, pieces: [] };
      sheets.push(sheet);
      spaces.push({ sheet, along: 0, across: 0, size: SHEET });
      spot = find();
    }
    if (!spot) throw new Error(`${piece.name} does not fit on a 4x8 sheet.`);
    const { space, size } = spot;
    const { sheet, along, across } = space;
    sheet.pieces.push({ piece, along, across, size });
    spaces.splice(spaces.indexOf(space), 1);
    const [a, c] = [size[0] + KERF, size[1] + KERF];
    const [restA, restC] = [space.size[0] - a, space.size[1] - c];
    const full = splitLong === restA > restC;
    if (restA > 0)
      spaces.push({
        sheet,
        along: along + a,
        across,
        size: [restA, full ? space.size[1] : size[1]],
      });
    if (restC > 0)
      spaces.push({
        sheet,
        along,
        across: across + c,
        size: [full ? size[0] : space.size[0], restC],
      });
  }
  return sheets;
}
