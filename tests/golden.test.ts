import { describe, expect, it } from 'vitest';
import { estimate, MODELS, takeoff } from '../src/engine';
import type { Design } from '../src/engine';
import { MODEL_IDS } from '../src/engine/design';
import { coop, inches, referenceTable, SEED_PRICES } from './helpers';

const build = (design: Design, changes: Partial<Design> = {}) =>
  takeoff({ ...design, ...changes }, { prices: SEED_PRICES });
const quantities = (design: Design, changes: Partial<Design> = {}) =>
  Object.fromEntries(build(design, changes).items.map((i) => [i.sku, i.qty]));

const CONFIGURATIONS: [string, Design][] = [
  ...MODEL_IDS.map((id): [string, Design] => [MODELS[id].name, coop(id)]),
  ...([48, 72, 96] as const).map((length): [string, Design] => [
    `Farmhouse + matching 4x${length / 12} run`,
    coop('farmhouse', { run: { kind: 'attached', length } }),
  ]),
  ...([96, 144, 192] as const).map((length): [string, Design] => [
    `Garden cottage + matching ${length / 12} ft run`,
    coop('garden', { run: { kind: 'attached', length } }),
  ]),
  ['Garden cottage + long window and vent', coop('garden', { extras: ['long-window', 'vent'] })],
  ...([96, 144, 192] as const).map((length): [string, Design] => [
    `Porch coop + matching ${length / 12} ft run`,
    coop('porch', { run: { kind: 'attached', length } }),
  ]),
  ...([96, 144, 192] as const).map((length): [string, Design] => [
    `Modern + matching ${length / 12} ft run`,
    coop('modern', { run: { kind: 'attached', length } }),
  ]),
  ...([96, 144, 192] as const).map((length): [string, Design] => [
    `Little barn + matching ${length / 12} ft run`,
    coop('barn', { run: { kind: 'attached', length } }),
  ]),
  ['Saltbox + attached 8x8 run', coop('saltbox', { run: { kind: 'attached', length: 96 } })],
  ['Saltbox + detached 8x8 run', coop('saltbox', { run: { kind: 'detached', length: 96 } })],
];

function matchesCutList(name: string, design: Design) {
  const [, ...rows] = referenceTable(`${name} cut list`);
  const expected = rows.map(([part, material, length, qty]) =>
    [part, material, inches(length!), Number(qty)].join(' | '),
  );
  const actual = build(design).cuts.map((c) => [c.name, c.material, c.length, c.qty].join(' | '));
  expect(actual.sort()).toEqual(expected.sort());
}

it('covers every configuration in REFERENCE-TAKEOFF.md', () => {
  const [, ...rows] = referenceTable('Totals by configuration');
  expect(CONFIGURATIONS.map(([name]) => name).sort()).toEqual(rows.map((r) => r[0]).sort());
});

describe.each(CONFIGURATIONS)('%s matches REFERENCE-TAKEOFF.md', (name, design) => {
  it('totals (section 1)', () => {
    const row = referenceTable('Totals by configuration').find((r) => r[0] === name)!;
    const metal = build(design);
    expect([
      name,
      metal.subtotal.toFixed(2),
      MODELS[design.model].roofs.length > 1
        ? build(design, { roof: 'shingle' }).subtotal.toFixed(2)
        : '–',
      build(design, { floor: 'bare' }).subtotal.toFixed(2),
      String(metal.cuts.reduce((n, c) => n + c.qty, 0)),
      metal.hardwareClothFt.toFixed(1),
    ]).toEqual(row);
  });

  it('shopping list (section 2)', () => {
    const [head, ...rows] = referenceTable('Shopping list, all configurations (metal roof)');
    const column = head!.indexOf(name);
    const expected = rows.filter((r) => r[column]).map((r) => [r[0], Number(r[column])]);
    expect(quantities(design)).toEqual(Object.fromEntries(expected));
  });
});

describe.each(CONFIGURATIONS.filter(([, d]) => d.run.kind === 'none'))('%s', (name, defaults) => {
  it.skipIf(MODELS[defaults.model].roofs.length === 1)('roof changes (section 3)', () => {
    const table = referenceTable('Shopping list changes by roof material (relative to metal)');
    const row = table.find((r) => r[0] === name)!;
    const metal = quantities(defaults);
    for (const [i, roof] of (['shingle'] as const).entries()) {
      const other = quantities(defaults, { roof });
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

  it('cut list (sections 4 to 7, 14, 18, 21, 23 and 26)', () => matchesCutList(name, defaults));
});

it('Farmhouse with a run matches section 15', () => {
  const run = { kind: 'attached', length: 96 } as const;
  matchesCutList('Farmhouse + matching 4x8 run', coop('farmhouse', { run }));
});

it('Garden cottage with a run matches section 19', () => {
  const run = { kind: 'attached', length: 144 } as const;
  matchesCutList('Garden cottage + matching 12 ft run', coop('garden', { run }));
});

it('Porch coop with a run matches section 28', () => {
  const run = { kind: 'attached', length: 144 } as const;
  matchesCutList('Porch coop + matching 12 ft run', coop('porch', { run }));
});

it('Little barn with a run matches section 11', () => {
  const run = { kind: 'attached', length: 144 } as const;
  matchesCutList('Little barn + matching 12 ft run', coop('barn', { run }));
});

it('Modern with a run matches section 25', () => {
  const run = { kind: 'attached', length: 144 } as const;
  matchesCutList('Modern + matching 12 ft run', coop('modern', { run }));
});

it('the attached 8x8 run adds the cuts in section 8', () => {
  const [, ...rows] = referenceTable("Add-on 8x8 run, attached to the Saltbox's 4 ft side");
  const run = new Set(rows.map((r) => r[0]));
  const { cuts } = build(coop('saltbox', { run: { kind: 'attached', length: 96 } }));
  expect(
    cuts
      .filter((c) => run.has(c.name))
      .map((c) => [c.name, c.material, c.length, c.qty].join(' | '))
      .sort(),
  ).toEqual(rows.map(([n, m, l, q]) => [n, m, inches(l!), Number(q)].join(' | ')).sort());
});

it('the cheapest Saltbox costs what the reference says', () => {
  const cheap = coop('saltbox', {
    roof: 'shingle',
    floor: 'bare',
    windows: { type: 'slider', size: '18x23', count: 0 },
  });
  const run = { kind: 'attached', length: 96 } as const;
  const costs = [build(cheap), build(cheap, { run })].map((t) => t.subtotal);
  expect(costs).toEqual([1401.96, 1872.56]);
});

it('adds contingency, then tax', () => {
  expect(estimate(1000)).toBe(1100);
  expect(estimate(1000, 0.0825)).toBe(1190.75);
});
