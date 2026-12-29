import { currentPrices, SKUS, type Prices, type Sku } from '../catalog/prices';
import type { Design } from '../design';
import { bounds } from '../geometry';
import { layout } from '../layout';
import type { Layout } from '../types';
import { flockSize, messagesFor, type FlockSize, type Message } from '../validate';
import { cutList, cutsFrom, packBoards, type Board, type CutLine } from './cuts';
import { areaAndCountItems, type Quantities } from './items';
import { labeler } from './labels';
import { packSheets, pieceList, piecesFrom, type PieceLine, type Sheet } from './sheets';

export interface ShoppingLine {
  sku: Sku;
  qty: number;
  unitPrice: number;
  /** The builder already has it, so it costs nothing. */
  owned: boolean;
  total: number;
}

export interface Takeoff {
  layout: Layout;
  cuts: CutLine[];
  boards: Board[];
  /** Plywood, roof panels, vinyl and siding cut-outs, with their sizes. */
  pieces: PieceLine[];
  sheets: Sheet[];
  items: ShoppingLine[];
  hardwareClothFt: number;
  /** Materials only, before contingency and tax. */
  subtotal: number;
  overallHeightIn: number;
  flock: FlockSize;
  messages: Message[];
}

export const CONTINGENCY = 0.1;

const cents = (n: number) => Math.round(n * 100) / 100;

export interface TakeoffOptions {
  prices?: Prices;
  owned?: ReadonlySet<Sku>;
  birds?: number;
}

export function takeoff(design: Design, options: TakeoffOptions = {}): Takeoff {
  const prices = options.prices ?? currentPrices();
  const built = layout(design);
  const label = labeler();
  const cuts = cutsFrom(built.parts, label);
  const boards = packBoards(cuts);
  const pieces = piecesFrom(built.parts, label);
  const sheets = packSheets(pieces);

  const qty: Quantities = areaAndCountItems(built, sheets, prices);
  for (const { sku } of boards) qty.set(sku, (qty.get(sku) ?? 0) + 1);
  const items = SKUS.filter((sku) => qty.get(sku)).map((sku) => {
    const n = qty.get(sku)!;
    const owned = options.owned?.has(sku) ?? false;
    return {
      sku,
      qty: n,
      unitPrice: prices[sku],
      owned,
      total: owned ? 0 : cents(n * prices[sku]),
    };
  });

  const extents = built.parts.map((p) => bounds(p.shape));
  const flock = flockSize(design, built.facts);
  return {
    layout: built,
    cuts: cutList(cuts),
    boards,
    pieces: pieceList(pieces),
    sheets,
    items,
    hardwareClothFt: built.facts.hardwareClothFt,
    subtotal: cents(items.reduce((sum, i) => sum + i.total, 0)),
    overallHeightIn:
      Math.max(...extents.map((b) => b.max[2])) - Math.min(...extents.map((b) => b.min[2])),
    flock,
    messages: messagesFor(design, built.facts, flock, options.birds),
  };
}

/** PRD section 9.2: contingency, then sales tax. */
export const estimate = (subtotal: number, taxRate = 0) =>
  cents(subtotal * (1 + CONTINGENCY) * (1 + taxRate));

/** What a change does to the estimate, in dollars. Negative saves money. */
export function costOfChange(
  design: Design,
  change: Partial<Design>,
  options: TakeoffOptions & { taxRate?: number } = {},
): number {
  const total = (d: Design) => estimate(takeoff(d, options).subtotal, options.taxRate);
  return cents(total({ ...design, ...change }) - total(design));
}
