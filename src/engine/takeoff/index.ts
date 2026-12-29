import { currentPrices, SKUS, type Prices, type Sku } from '../catalog/prices';
import type { Design } from '../design';
import { bounds } from '../geometry';
import { layout } from '../layout';
import type { Layout } from '../types';
import { flockSize, messagesFor, type FlockSize, type Message } from '../validate';
import { cutList, cutsFrom, packBoards, type Board, type CutLine } from './cuts';
import { areaAndCountItems, type Quantities } from './items';

export interface ShoppingLine {
  sku: Sku;
  qty: number;
  unitPrice: number;
  total: number;
}

export interface Takeoff {
  layout: Layout;
  cuts: CutLine[];
  boards: Board[];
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

export function takeoff(
  design: Design,
  options: { prices?: Prices; birds?: number } = {},
): Takeoff {
  const prices = options.prices ?? currentPrices();
  const built = layout(design);
  const cuts = cutsFrom(built.parts);
  const boards = packBoards(cuts);

  const qty: Quantities = areaAndCountItems(built, prices);
  for (const { sku } of boards) qty.set(sku, (qty.get(sku) ?? 0) + 1);
  const items = SKUS.filter((sku) => qty.get(sku)).map((sku) => {
    const n = qty.get(sku)!;
    return { sku, qty: n, unitPrice: prices[sku], total: cents(n * prices[sku]) };
  });

  const extents = built.parts.map((p) => bounds(p.shape));
  const flock = flockSize(design, built.facts);
  return {
    layout: built,
    cuts: cutList(cuts),
    boards,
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
