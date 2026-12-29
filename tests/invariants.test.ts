import { describe, expect, it } from 'vitest';
import { feetAndInches } from '../src/components/text';
import { layout, MODELS, takeoff, UnsupportedDesignError } from '../src/engine';
import { KERF } from '../src/engine/constants';
import { bounds, box, polygonArea, prism, type Bounds } from '../src/engine/geometry';
import { MODEL_IDS, ROOFS, type Design } from '../src/engine/design';
import { allDesigns, allRuns, coop, cottage, label, SEED_PRICES } from './helpers';
import { overlap, overlappingParts } from './overlap';

const GROUPS: [string, Design[]][] = [
  ...MODEL_IDS.map((id): [string, Design[]] => [id, allDesigns(id)]),
  ['coop with an add-on run', allRuns()],
];

describe.each(GROUPS)('every valid %s', (_, designs) => {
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
        // The partition's siding is trimmed to width after it is cut to length.
        if (p.source.kind !== 'cut' || p.id.startsWith('BRZ-PARTITION-SIDING')) continue;
        const { shape, source } = p;
        const edges = shape.profile.map(([a, b], i) => {
          const [c, e] = shape.profile[(i + 1) % shape.profile.length]!;
          return Math.hypot(c - a, e - b);
        });
        // Long point to long point, for boards whose ends are cut at an angle.
        const spans = shape.profile.map(([a, b], i) => {
          const [c, e] = shape.profile[(i + 1) % shape.profile.length]!;
          const along = shape.profile.map(([x, y]) => (x * (c - a) + y * (e - b)) / edges[i]!);
          return Math.max(...along) - Math.min(...along);
        });
        const sizes = [shape.to - shape.from, ...edges, ...spans];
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
            const span = (h: typeof a, k: 0 | 1) => [
              Math.min(...h.map((q) => q[k])),
              Math.max(...h.map((q) => q[k])),
            ];
            const apart = ([0, 1] as const).some((k) => {
              const [[a0, a1], [b0, b1]] = [span(a, k), span(b, k)];
              return a1! <= b0! || b1! <= a0!;
            });
            expect(apart, `${p.id} ${label(d)}`).toBe(true);
          }),
        );
      }
  });
});

it('checks the full option range', () =>
  expect(GROUPS.map(([, d]) => d.length)).toEqual([72, 480, 240, 1344, 24]));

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

// Floor finish and color do not move solid parts, and fewer windows or nests is a subset of more.
const fullest = MODEL_IDS.flatMap((id) => {
  const { maxNestBanks, maxWindows } = MODELS[id];
  return allDesigns(id).filter(
    (d) => d.floor === 'bare' && d.nestBanks === maxNestBanks && d.windows.count === maxWindows,
  );
});
const withRun = allRuns().flatMap((d) => ROOFS.map((roof): Design => ({ ...d, roof })));
const solidVariants = [...fullest, ...withRun].map((d) => [label(d), d] as const);

describe.each(solidVariants)('%s', (_, d) => {
  const { parts } = layout(d);

  it('has no overlapping solid parts', () => expect(overlappingParts(parts)).toEqual([]));

  it('has no part floating free', () => {
    // Roosts rest on lift-out brackets that are not drawn.
    const solid = parts.filter((p) => p.solid && p.assembly !== 'roost');
    const boxes = solid.map((p) => bounds(p.shape));
    // Gates and doors hang in a 1/4 in gap.
    const touches = (a: Bounds, b: Bounds) =>
      a.min.every((v, i) => v <= b.max[i]! + 0.26 && b.min[i]! <= a.max[i]! + 0.26);
    // Everything should be reachable from the pavers.
    const reached = new Set(solid.flatMap((p, i) => (p.material === 'PAVER' ? [i] : [])));
    for (const i of reached)
      boxes.forEach((b, k) => !reached.has(k) && touches(boxes[i]!, b) && reached.add(k));
    expect(solid.filter((_, i) => !reached.has(i)).map((p) => p.id)).toEqual([]);
  });

  it('joins roof sheets and purlins over rafters', () => {
    const rafters = parts.filter((p) => p.name === 'Rafter').map((p) => bounds(p.shape));
    const pieces = parts.filter((p) => p.name === 'Purlin' || p.name === 'Roof sheathing');
    expect(pieces.length).toBeGreaterThan(0);
    const all = pieces.map((p) => bounds(p.shape));
    const [left, right] = [
      Math.min(...all.map((b) => b.min[0])),
      Math.max(...all.map((b) => b.max[0])),
    ];
    for (const x of all.flatMap((b) => [b.min[0], b.max[0]])) {
      if (x === left || x === right) continue;
      expect(rafters.some((b) => b.min[0] < x && x < b.max[0])).toBe(true);
    }
  });

  it('buys enough hardware cloth for what is drawn', () => {
    const drawn = parts
      .filter((p) => p.material === 'HC')
      .reduce((sum, { shape }) => {
        const { min, max } = bounds(shape);
        const [, short, long] = max.map((v, i) => v - min[i]!).sort((p, q) => p - q);
        const lost = (shape.holes ?? []).reduce((n, hole) => n + polygonArea(hole), 0);
        return sum + short! * long! - lost;
      }, 0);
    const feet = drawn / 48 / 12;
    const counted = takeoff(d, { prices: SEED_PRICES }).hardwareClothFt;
    expect(counted).toBeGreaterThan(feet);
  });
});

describe('Cottage geometry', () => {
  const { parts, facts } = layout(cottage());

  it('gets both sloped sides out of one sheet', () => {
    const sides = parts.filter((p) => p.name === 'Side siding');
    const area = sides.reduce((sum, p) => sum + polygonArea(p.shape.profile), 0);
    expect(area + 48 * KERF).toBeCloseTo(48 * 96, 6);
  });

  it('leaves at least 10% of the floor area open at the eaves', () => {
    const open = parts
      .filter((p) => p.name === 'Eave vent mesh')
      .map((p) => bounds(p.shape))
      .reduce((sum, b) => sum + (b.max[0] - b.min[0]) * (b.max[2] - b.min[2]), 0);
    expect(open / 144 / facts.coopFloorSqFt).toBeGreaterThan(0.1);
  });
});

describe('attached runs', () => {
  it('fit under the edge of the roof', () => {
    for (const d of allRuns().filter((r) => r.run.kind === 'attached')) {
      const { parts } = layout(d);
      const top = Math.max(
        ...parts.filter((p) => p.name.startsWith('Run panel')).map((p) => bounds(p.shape).max[2]),
      );
      expect(top).toBe(72);
      const eave = Math.min(
        ...parts.filter((p) => p.name === 'Fly rafter').map((p) => bounds(p.shape).min[2]),
      );
      expect(eave, label(d)).toBeGreaterThan(top - 1);
    }
  });

  it('count toward the footprint and the flock, and detached ones do not', () => {
    const facts = (run: Design['run'], model: 'cottage' | 'homestead' = 'cottage') =>
      layout(coop(model, { run })).facts;
    expect(facts({ kind: 'attached', length: 96 })).toMatchObject({
      runSqFt: 64,
      footprintSqFt: 96,
    });
    expect(facts({ kind: 'detached', length: 96 })).toMatchObject({
      runSqFt: 0,
      footprintSqFt: 32,
    });
    expect(facts({ kind: 'attached', length: 192 }, 'homestead')).toMatchObject({
      runSqFt: 128,
      footprintSqFt: 192,
    });
  });
});

describe('sizes', () => {
  it('match PRD section 7.1', () => {
    const tall = MODEL_IDS.map((id) =>
      feetAndInches(takeoff(coop(id), { prices: SEED_PRICES }).overallHeightIn),
    );
    expect(tall).toEqual(['7 ft 6 in', '7 ft 6 in', '8 ft 10 in', '9 ft 3 in']);
  });
});

it('refuses designs that cannot be built', () => {
  const run = { kind: 'attached', length: 96 } as const;
  const windows = { type: 'slider', size: '18x23', count: 3 } as const;
  for (const design of [
    coop('bantam', { run }),
    coop('breezeway', { run }),
    coop('bantam', { windows }),
    cottage({ nestBanks: 3 }),
  ])
    expect(() => layout(design)).toThrow(UnsupportedDesignError);
});
