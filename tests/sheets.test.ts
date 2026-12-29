import { describe, expect, it } from 'vitest';
import { costOfChange, SHEET, takeoff } from '../src/engine';
import { MODEL_IDS } from '../src/engine/design';
import { allDesigns, allRuns, cottage, SEED_PRICES } from './helpers';

const plans = [...MODEL_IDS.flatMap(allDesigns), ...allRuns()].map((d) =>
  takeoff(d, { prices: SEED_PRICES }),
);

describe('plywood layout', () => {
  it('places every plywood piece once, on the sheet, clear of the others', () => {
    for (const { sheets, pieces } of plans) {
      const placed = sheets.flatMap((s) => s.pieces.map((p) => p.piece.partId));
      const wanted = pieces.filter((p) => /^(PLY|CDX)/.test(p.material)).flatMap((p) => p.partIds);
      expect([...placed].sort()).toEqual([...wanted].sort());
      for (const { pieces: on } of sheets)
        on.forEach((a, i) => {
          expect(a.along + a.size[0]).toBeLessThanOrEqual(SHEET[0] + 1e-6);
          expect(a.across + a.size[1]).toBeLessThanOrEqual(SHEET[1] + 1e-6);
          for (const b of on.slice(i + 1)) {
            const apart =
              a.along + a.size[0] < b.along ||
              b.along + b.size[0] < a.along ||
              a.across + a.size[1] < b.across ||
              b.across + b.size[1] < a.across;
            expect(apart, `${a.piece.name} and ${b.piece.name}`).toBe(true);
          }
        });
    }
  });

  it('buys as many sheets as the layout uses', () => {
    for (const { sheets, items } of plans)
      for (const sku of ['PLY-23/32', 'CDX-15/32'] as const)
        // Bantam's floor is half a sheet, which the shop can bill as half.
        expect(Math.ceil(items.find((i) => i.sku === sku)!.qty)).toBe(
          sheets.filter((s) => s.sku === sku).length,
        );
  });

  it('buys a second sheet for two nest banks under a PVC roof', () => {
    const { items } = takeoff(cottage({ roof: 'pvc', nestBanks: 2 }), { prices: SEED_PRICES });
    expect(items.find((i) => i.sku === 'CDX-15/32')?.qty).toBe(2);
  });
});

describe('labels', () => {
  it('are unique per line and match between the cut list and the diagrams', () => {
    for (const { cuts, pieces, boards, sheets } of plans) {
      const qty = new Map([...cuts, ...pieces].map((l) => [l.label, l.qty]));
      expect(qty.size).toBe(cuts.length + pieces.length);
      const drawn = new Map<string, number>();
      const count = (label: string) => drawn.set(label, (drawn.get(label) ?? 0) + 1);
      boards.forEach((b) => b.cuts.forEach((c) => count(c.label)));
      sheets.forEach((s) => s.pieces.forEach((p) => count(p.piece.label)));
      for (const [label, n] of drawn) expect(n, label).toBe(qty.get(label));
      for (const cut of cuts) expect(drawn.has(cut.label), cut.name).toBe(true);
    }
  });
});

describe('cost options', () => {
  it('prices a change with contingency and tax', () => {
    const change = { roof: 'pvc' } as const;
    expect(costOfChange(cottage(), change, { prices: SEED_PRICES })).toBeCloseTo(-128.92, 2);
    expect(costOfChange(cottage(), change, { prices: SEED_PRICES, taxRate: 0.0825 })).toBeCloseTo(
      -128.92 * 1.0825,
      1,
    );
  });

  it('charges nothing for things already owned, but still lists them', () => {
    const all = takeoff(cottage(), { prices: SEED_PRICES });
    const some = takeoff(cottage(), { prices: SEED_PRICES, owned: new Set(['SPF-2x4x8']) });
    const line = some.items.find((i) => i.sku === 'SPF-2x4x8')!;
    expect(line).toMatchObject({ qty: 25, owned: true, total: 0 });
    expect(some.subtotal).toBeCloseTo(all.subtotal - 25 * 4.4, 2);
  });
});
