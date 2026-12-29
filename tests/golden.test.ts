import { describe, expect, it } from 'vitest';
import { estimate, takeoff } from '../src/engine';
import type { Design } from '../src/engine';
import { cottage, inches, referenceTable, SEED_PRICES } from './helpers';

const build = (changes: Partial<Design> = {}) => takeoff(cottage(changes), { prices: SEED_PRICES });
const quantities = (changes: Partial<Design> = {}) =>
  Object.fromEntries(build(changes).items.map((i) => [i.sku, i.qty]));

describe('Cottage matches REFERENCE-TAKEOFF.md', () => {
  it('totals (section 1)', () => {
    const row = referenceTable('Totals by configuration').find((r) => r[0] === 'Cottage')!;
    const metal = build();
    expect([
      'Cottage',
      metal.subtotal.toFixed(2),
      build({ roof: 'shingle' }).subtotal.toFixed(2),
      build({ roof: 'pvc' }).subtotal.toFixed(2),
      build({ floor: 'bare' }).subtotal.toFixed(2),
      String(metal.cuts.reduce((n, c) => n + c.qty, 0)),
      metal.hardwareClothFt.toFixed(1),
    ]).toEqual(row);
  });

  it('shopping list (section 2)', () => {
    const [head, ...rows] = referenceTable('Shopping list, all configurations (metal roof)');
    const column = head!.indexOf('Cottage');
    const expected = rows.filter((r) => r[column]).map((r) => [r[0], Number(r[column])]);
    expect(quantities()).toEqual(Object.fromEntries(expected));
  });

  it('roof changes (section 3)', () => {
    const table = referenceTable('Shopping list changes by roof material (relative to metal)');
    const row = table.find((r) => r[0] === 'Cottage')!;
    const metal = quantities();
    for (const [i, roof] of (['shingle', 'pvc'] as const).entries()) {
      const other = quantities({ roof });
      const changed = [...new Set([...Object.keys(metal), ...Object.keys(other)])]
        .map((sku) => [sku, (other[sku] ?? 0) - (metal[sku] ?? 0)] as const)
        .filter(([, n]) => n !== 0);
      const expected = row[i + 1]!.split(', ').map((entry) => {
        const [sku, n] = entry.split(' ');
        return [sku, Number(n)];
      });
      expect(Object.fromEntries(changed), roof).toEqual(Object.fromEntries(expected));
    }
  });

  it('cut list (section 5)', () => {
    const [, ...rows] = referenceTable('Cottage cut list');
    const expected = rows.map(([part, material, length, qty]) => ({
      part,
      material,
      length: inches(length!),
      qty: Number(qty),
    }));
    const actual = build().cuts.map((c) => ({
      part: c.name,
      material: c.material as string,
      length: c.length,
      qty: c.qty,
    }));
    const key = (c: { part?: string | undefined; length: number }) => `${c.part} ${c.length}`;
    const sort = <T extends { part?: string | undefined; length: number }>(list: T[]) =>
      list.sort((a, b) => key(a).localeCompare(key(b)));
    expect(sort(actual)).toEqual(sort(expected));
  });

  it('adds contingency, then tax', () => {
    expect(estimate(1000)).toBe(1100);
    expect(estimate(1000, 0.0825)).toBe(1190.75);
  });
});
