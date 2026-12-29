import { describe, expect, it } from 'vitest';
import { layout, takeoff, UnsupportedDesignError } from '../src/engine';
import { KERF } from '../src/engine/constants';
import { bounds, box, polygonArea, prism } from '../src/engine/geometry';
import { allCottages, cottage, SEED_PRICES } from './helpers';
import { overlap, overlappingParts } from './overlap';

const designs = allCottages();
const label = (d: (typeof designs)[number]) =>
  `${d.roof} ${d.floor} nests:${d.nestBanks} ${d.windows.type} ${d.windows.size} x${d.windows.count}`;

describe('every valid Cottage', () => {
  it('covers the full option range', () => expect(designs).toHaveLength(240));

  it('fits its cuts and kerfs on the boards, each cut exactly once', () => {
    for (const d of designs) {
      const t = takeoff(d, { prices: SEED_PRICES });
      for (const board of t.boards) {
        const used = board.cuts.reduce((sum, c) => sum + c.length, 0);
        const kerfs = KERF * (board.cuts.length - 1);
        expect(used + kerfs + board.offcut, label(d)).toBeCloseTo(board.length, 6);
        expect(board.offcut, label(d)).toBeGreaterThanOrEqual(-1e-6);
      }
      const placed = t.boards.flatMap((b) => b.cuts.flatMap((c) => c.partIds)).sort();
      const listed = t.cuts.flatMap((c) => c.partIds).sort();
      const cut = t.layout.parts
        .filter((p) => p.source.kind === 'cut' || p.source.kind === 'blank')
        .map((p) => p.id)
        .sort();
      expect(placed, label(d)).toEqual(cut);
      expect(listed, label(d)).toEqual(cut);
    }
  });

  it('has unique part ids, and cut-outs that come from a real part', () => {
    for (const d of designs) {
      const { parts } = layout(d);
      const ids = new Set(parts.map((p) => p.id));
      expect(ids.size, label(d)).toBe(parts.length);
      for (const p of parts)
        if (p.source.kind === 'cut-out') expect(ids, label(d)).toContain(p.source.from);
    }
  });

  it('draws each cut at the length it is cut', () => {
    for (const d of designs)
      for (const p of layout(d).parts) {
        if (p.source.kind !== 'cut') continue;
        const { shape, source } = p;
        const edges = shape.profile.map(([a, b], i) => {
          const [c, e] = shape.profile[(i + 1) % shape.profile.length]!;
          return Math.hypot(c - a, e - b);
        });
        const sizes = [shape.to - shape.from, ...edges];
        const closest = Math.min(...sizes.map((s) => Math.abs(s - source.length)));
        expect(closest, `${p.id} ${source.length}`).toBeLessThan(0.001);
      }
  });

  it('never cuts two openings into the same space', () => {
    for (const d of designs)
      for (const p of layout(d).parts) {
        const holes = p.shape.holes ?? [];
        holes.forEach((a, i) =>
          holes.slice(i + 1).forEach((b) => {
            const span = (h: typeof a) => [
              Math.min(...h.map((q) => q[0])),
              Math.max(...h.map((q) => q[0])),
            ];
            const [[a0, a1], [b0, b1]] = [span(a), span(b)];
            expect(a1! <= b0! || b1! <= a0!, `${p.id} ${label(d)}`).toBe(true);
          }),
        );
      }
  });
});

describe('overlap check', () => {
  const block = box(0, 10, 0, 10, 0, 10);
  it('finds real overlaps and ignores contact', () => {
    expect(overlap(block, box(9.8, 20, 0, 10, 0, 10))).toBe(true);
    expect(overlap(block, box(9.9, 20, 0, 10, 0, 10))).toBe(false);
    expect(overlap(block, box(10, 20, 0, 10, 0, 10))).toBe(false);
  });
  it('handles sloped faces, crossed axes and holes', () => {
    const below = prism('x', 0, 10, [
      [0, 0],
      [10, 0],
      [10, 10],
    ]);
    const above = (gap: number) =>
      prism('x', 0, 10, [
        [0, gap],
        [10, 10 + gap],
        [0, 10 + gap],
      ]);
    expect(overlap(below, above(0))).toBe(false);
    expect(overlap(below, above(-0.5))).toBe(true);
    const ring = prism(
      'z',
      0,
      10,
      [
        [0, 0],
        [10, 0],
        [10, 10],
        [0, 10],
      ],
      [
        [
          [3, 3],
          [7, 3],
          [7, 7],
          [3, 7],
        ],
      ],
    );
    expect(overlap(ring, box(3, 7, 3, 7, -5, 15))).toBe(false);
    expect(overlap(ring, box(3, 7.5, 3, 7, -5, 15))).toBe(true);
  });
});

// Floor finish and color do not move solid parts, and fewer windows is a subset of more.
const solidVariants = designs.filter(
  (d) => d.floor === 'bare' && d.nestBanks === 2 && d.windows.count === 4,
);
it.each(solidVariants.map((d) => [label(d), d] as const))('no solid parts overlap: %s', (_, d) =>
  expect(overlappingParts(layout(d).parts)).toEqual([]),
);

describe('Cottage geometry', () => {
  const { parts, facts } = layout(cottage());

  it('gets both sloped sides out of one sheet', () => {
    const sides = parts.filter((p) => p.name === 'Side siding');
    const area = sides.reduce((sum, p) => sum + polygonArea(p.shape.profile), 0);
    expect(area + 48 * KERF).toBeCloseTo(48 * 96, 6);
  });

  it('is about 7 ft 9 in tall', () => {
    const { overallHeightIn } = takeoff(cottage(), { prices: SEED_PRICES });
    expect(overallHeightIn).toBeGreaterThan(91);
    expect(overallHeightIn).toBeLessThan(94);
  });

  it('leaves at least 10% of the floor area open at the eaves', () => {
    const open = parts
      .filter((p) => p.name === 'Eave vent mesh')
      .map((p) => bounds(p.shape))
      .reduce((sum, b) => sum + (b.max[0] - b.min[0]) * (b.max[2] - b.min[2]), 0);
    expect(open / 144 / facts.coopFloorSqFt).toBeGreaterThan(0.1);
  });
});

it('refuses designs that are not built yet', () => {
  expect(() => layout(cottage({ model: 'homestead' }))).toThrow(UnsupportedDesignError);
  expect(() => layout(cottage({ run: { kind: 'attached', length: 96 } }))).toThrow(
    UnsupportedDesignError,
  );
  expect(() => layout(cottage({ nestBanks: 3 }))).toThrow(UnsupportedDesignError);
});
