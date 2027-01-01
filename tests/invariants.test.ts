import { describe, expect, it } from 'vitest';
import { feetAndInches, hasLongWindow } from '../src/components/text';
import { layout, MODELS, takeoff, UnsupportedDesignError } from '../src/engine';
import { KERF } from '../src/engine/constants';
import { bounds, box, polygonArea, prism, type Bounds } from '../src/engine/geometry';
import { MODEL_IDS, ROOFS, type Design } from '../src/engine/design';
import type { Move, Part, Point } from '../src/engine/types';
import { flatSize } from '../src/engine/takeoff/sheets';
import { allDesigns, allRuns, coop, saltbox, label, SEED_PRICES } from './helpers';
import { depth, overlap, overlappingParts } from './overlap';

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

  it('rests both ends of every roost on something', () => {
    const near = (a: Part, b: Part) => {
      const [p, q] = [bounds(a.shape), bounds(b.shape)];
      return [0, 1, 2].every((i) => p.min[i]! <= q.max[i]! + 0.01 && q.min[i]! <= p.max[i]! + 0.01);
    };
    for (const d of designs) {
      const { parts } = layout(d);
      const cleats = parts.filter((p) => /^Roost (cleat|leg)$/.test(p.name));
      for (const r of parts.filter((p) => p.name === 'Roost'))
        expect(
          cleats.filter((c) => near(c, r)),
          `${label(d)} ${r.id}`,
        ).toHaveLength(2);
      const studs = parts.filter((p) => p.layer === 'frame' && /^wall/.test(p.assembly));
      for (const c of cleats.filter((p) => p.name === 'Roost cleat'))
        expect(studs.filter((s) => near(c, s)).length, `${label(d)} ${c.id}`).toBeGreaterThan(1);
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
  expect(GROUPS.map(([, d]) => d.length)).toEqual([48, 96, 48, 8, 96, 32, 48, 112, 24]));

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
    const rafters = parts
      .filter((p) => /^(Top r|R)after$/.test(p.name))
      .map((p) => bounds(p.shape));
    const pieces = parts.filter((p) => p.name === 'Purlin' || p.name === 'Roof sheathing');
    expect(pieces.length).toBeGreaterThan(0);
    const all = pieces.map((p) => bounds(p.shape));
    const { min, max } = rafters[0]!;
    const k = max[0] - min[0] < max[1] - min[1] ? 0 : 1;
    const [left, right] = [
      Math.min(...all.map((b) => b.min[k])),
      Math.max(...all.map((b) => b.max[k])),
    ];
    for (const x of all.flatMap((b) => [b.min[k], b.max[k]])) {
      if (x === left || x === right) continue;
      expect(rafters.some((b) => b.min[k] < x && x < b.max[k])).toBe(true);
    }
  });

  it('sheds rain past the boards at the edges of the roof', () => {
    const { roof, roofShape } = d;
    const extent = (name: RegExp) => {
      const all = parts.filter((p) => name.test(p.name)).map((p) => bounds(p.shape));
      expect(all.length, String(name)).toBeGreaterThan(0);
      return [0, 1].map((k) => [
        Math.min(...all.map((b) => b.min[k]!)),
        Math.max(...all.map((b) => b.max[k]!)),
      ]) as [[number, number], [number, number]];
    };
    const [skin, boards] = [
      extent(/^(Roof panel|Shingles$)/),
      extent(/^(Fascia|(Side r|R)ake board)$/),
    ];
    const past = (k: 0 | 1) => [boards[k][0] - skin[k][0], skin[k][1] - boards[k][1]];
    // The ridge, and so the low edges, run front to back on the steep coops and the barn.
    // Modern's one slope falls to the left; the others fall to the back.
    const leftward = d.model === 'modern';
    const turned = leftward || (roofShape !== 'slant' && d.model !== 'saltbox');
    const [down, along] = turned ? ([0, 1] as const) : ([1, 0] as const);
    const [high, low] = leftward ? past(down).reverse() : past(down);
    // The same 1-3/8 in down the slope is less across when the roof is this steep.
    const steep = { aframe: 0.9, barn: roof === 'metal' ? 0.65 : 0.25 }[d.model as string];
    const ample = steep ?? (roof === 'metal' ? 1.3 : 0.5);
    expect(low).toBeGreaterThan(ample);
    if (roofShape !== 'slant') expect(high).toBeGreaterThan(ample);
    // Water off a one-slope roof's high edge meets only the cap, which covers the whole board.
    else {
      const [cap, board] = [extent(/^High edge cap$/)[down], boards[down]];
      if (leftward) expect(cap[1]).toBeGreaterThan(board[1]);
      else expect(cap[0]).toBeLessThan(board[0]);
    }
    if (roof === 'shingle') expect(Math.min(...past(along))).toBeCloseTo(0.5, 6);
    else {
      const trim = extent(/^Side trim$/)[along];
      expect(trim[0]).toBeLessThan(boards[along][0]);
      expect(trim[1]).toBeGreaterThan(boards[along][1]);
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

describe('framing', () => {
  const inside = (p: readonly number[], b: Bounds) =>
    p.every((v, i) => b.min[i]! < v && v < b.max[i]!);

  it('puts wood on all four sides of every window, and nothing across it', () => {
    for (const d of [...fullest, ...withRun].filter((d) => d.windows.type === 'slider')) {
      const { parts } = layout(d);
      // The box around a sloping rafter reaches much lower than the rafter does.
      const walls = parts.filter((p) => p.layer === 'frame' && p.assembly !== 'roof-frame');
      const wood = walls.map((p) => bounds(p.shape));
      const units = parts.filter((p) => p.material === 'WINDOW' && !p.unit);
      expect(units).toHaveLength(d.windows.count + (hasLongWindow(d) ? 1 : 0));
      for (const unit of units) {
        const { min, max } = bounds(unit.shape);
        const away = max[0] - min[0] < 1 ? 0 : 1;
        const along = 1 - away;
        const middle = min.map((v, i) => (v + max[i]!) / 2);
        // Two inches in from the siding, which is behind the flange.
        const depths = [min[away] - 2, max[away] + 2];
        const at = (u: number, z: number) =>
          depths.some((v) => {
            const point = [0, 0, z];
            point[away] = v;
            point[along] = u;
            return wood.some((b) => inside(point, b));
          });
        // The flange laps the framing by 5/8 in, less the 1/8 in it is short of the opening.
        for (const u of [min[along]! + 0.3, max[along]! - 0.3])
          expect(at(u, middle[2]!), `${unit.id} ${label(d)}`).toBe(true);
        for (const z of [min[2] + 0.3, max[2] - 0.3])
          expect(at(middle[along]!, z), `${unit.id} ${label(d)}`).toBe(true);
        expect(at(middle[along]!, middle[2]!), `${unit.id} ${label(d)}`).toBe(false);
      }
    }
  });

  it('leaves nothing standing between a pair of doors', () => {
    const { parts } = layout(saltbox());
    const leaves = parts.filter((p) => p.name === 'Access door').map((p) => bounds(p.shape));
    const middle = 48;
    expect(leaves.map((b) => [b.min[0], b.max[0]])).toEqual([
      [25.5, middle],
      [middle, 70.5],
    ]);
    const [z0, z1] = [leaves[0]!.min[2] + 1, leaves[0]!.max[2] - 1];
    const inTheWay = parts.filter((p) => {
      const b = bounds(p.shape);
      const across = b.min[0] < middle && b.max[0] > middle;
      return (
        p.assembly === 'wall-front' &&
        p.layer === 'frame' &&
        across &&
        b.min[2] < z1 &&
        b.max[2] > z0
      );
    });
    expect(inTheWay.map((p) => p.id)).toEqual([]);
  });

  it('covers the floor frame with siding', () => {
    for (const model of [
      'farmhouse',
      'garden',
      'modern',
      'aframe',
      'loft',
      'porch',
      'saltbox',
      'barn',
    ] as const) {
      const { parts } = layout(coop(model));
      const low = (name: RegExp) =>
        parts.filter((p) => name.test(p.name)).map((p) => bounds(p.shape).min[2]);
      const frame = Math.min(...low(/^Deck (rim|joist)$/));
      for (const z of low(/^(?!Peak).*siding$/)) expect(z, model).toBeLessThanOrEqual(frame);
    }
  });
});

describe('Saltbox geometry', () => {
  const { parts, facts } = layout(saltbox());

  it('lays two slopes of the same pitch on one ridge', () => {
    const slopes = parts
      .filter((p) => p.name === 'Rafter')
      .map((p) => bounds(p.shape))
      .map(({ min, max }) => [(max[2] - min[2]) / (max[1] - min[1]), max[1] - min[1]] as const);
    const short = slopes.filter(([, across]) => across < 30);
    expect([short.length, slopes.length]).toEqual([5, 10]);
    const ridge = bounds(parts.find((p) => p.name === 'Ridge board')!.shape);
    const posts = parts.filter((p) => p.name === 'Ridge post').map((p) => bounds(p.shape));
    expect(posts.map((b) => [b.min[1], b.max[1]])).toEqual([
      [ridge.min[1], ridge.max[1]],
      [ridge.min[1], ridge.max[1]],
    ]);
    for (const b of posts) expect(b.max[2]).toBeCloseTo(ridge.min[2], 6);
  });

  it('carries the left ridge post down to the nest header', () => {
    const [header] = parts.filter((p) => p.name === 'Nest header').map((p) => bounds(p.shape));
    const [stud] = parts.filter((p) => p.name === 'End cripple').map((p) => bounds(p.shape));
    expect(stud!.min[2]).toBeCloseTo(header!.max[2], 6);
  });

  it('leaves at least 10% of the floor area open at the eaves', () => {
    const open = parts
      .filter((p) => p.name === 'Eave vent mesh')
      .map((p) => bounds(p.shape))
      .reduce((sum, b) => sum + (b.max[0] - b.min[0]) * (b.max[2] - b.min[2]), 0);
    expect(open / 144 / facts.coopFloorSqFt).toBeGreaterThan(0.1);
  });
});

describe('Loft geometry', () => {
  const { parts, facts } = layout(coop('loft'));
  const named = (name: string) => parts.filter((p) => p.name === name).map((p) => bounds(p.shape));

  it('is 4 x 8 under one roof, with the space below the coop as run', () => {
    expect(facts).toMatchObject({ coopFloorSqFt: 16, runSqFt: 32, footprintSqFt: 32 });
    const end = Math.max(...named('Run end upright').map((b) => b.max[1]));
    expect(end).toBe(96);
  });

  it('opens both peaks between the posts that hold the ridge', () => {
    const opening = (b: ReturnType<typeof bounds>) => [b.max[0] - b.min[0], b.max[2] - b.min[2]];
    const [pane] = named('Acrylic window, 13-1/2 x 13-1/2');
    expect(opening(pane!)).toEqual([13.5, 13.5]);
    const studs = named('Peak stud');
    expect(studs).toHaveLength(4);
    for (const b of studs) expect(b.max[0] <= 18 || b.min[0] >= 30).toBe(true);
  });

  it('leaves at least 10% of the floor area open at the eaves', () => {
    const open = named('Eave vent mesh')
      .filter((b) => b.min[1] < 48)
      .reduce((sum, b) => sum + (b.max[1] - b.min[1]) * (b.max[2] - b.min[2]), 0);
    expect(open / 144 / facts.coopFloorSqFt).toBeGreaterThan(0.1);
  });
});

describe('Farmhouse geometry', () => {
  const run = { kind: 'attached', length: 96 } as const;
  const { parts, facts } = layout(coop('farmhouse', { run }));
  const named = (name: string) =>
    parts.filter((p) => p.name === name).map((p) => ({ ...p, b: bounds(p.shape) }));
  const area = (name: string, i: 0 | 1, j: 1 | 2) =>
    named(name).reduce((sum, { b }) => sum + (b.max[i] - b.min[i]) * (b.max[j] - b.min[j]), 0);

  it('gets the back of both sides out of one sheet', () => {
    const halves = named('Side siding, half width');
    expect(halves).toHaveLength(2);
    const wide = halves.reduce((sum, { b }) => sum + b.max[1] - b.min[1], 0);
    expect(wide + KERF).toBeCloseTo(48, 6);
  });

  it('gets both ends of the nest box out of one piece', () => {
    const wide = named('Nest box end').reduce((sum, { b }) => sum + b.max[0] - b.min[0], 0);
    expect(wide + KERF).toBeLessThan(48);
  });

  it('leaves at least 10% of the floor area open at the eaves', () => {
    const { parts: alone } = layout(coop('farmhouse'));
    const open = alone
      .filter((p) => p.name === 'Eave vent mesh')
      .map((p) => bounds(p.shape))
      .reduce((sum, b) => sum + (b.max[1] - b.min[1]) * (b.max[2] - b.min[2]), 0);
    expect(open / 144 / facts.coopFloorSqFt).toBeGreaterThan(0.1);
  });

  it('keeps the doorway clear above the curb', () => {
    const [door] = named('Access door');
    const wall = parts.filter((p) => p.assembly === 'wall-front' && p.layer === 'frame');
    const { min, max } = door!.b;
    const inTheWay = wall.filter((p) => {
      const b = bounds(p.shape);
      return b.min[0] < 24 && b.max[0] > 24 && b.max[2] > min[2] + 1 && b.min[2] < max[2] - 1;
    });
    expect(inTheWay.map((p) => p.id)).toEqual([]);
  });

  it('lets the nest lid open flat against the wall between the corner boards', () => {
    const [lid] = named('Nest lid');
    const corners = named('Corner trim').filter((p) => p.assembly === 'trim-right');
    for (const { b } of corners)
      expect(b.max[1] < lid!.b.min[1] || b.min[1] > lid!.b.max[1]).toBe(true);
  });

  it('joins the ridge board over a post', () => {
    const [front, back] = named('Ridge board');
    expect(front!.b.max[1]).toBe(back!.b.min[1]);
    const posts = named('Ridge post').map(({ b }) => b);
    expect(posts.some((b) => b.min[1] < back!.b.min[1] && back!.b.min[1] < b.max[1])).toBe(true);
  });

  it('counts the space under the coop as run', () => {
    expect(facts).toMatchObject({ runSqFt: 56, footprintSqFt: 56, coopFloorSqFt: 24 });
    expect(area('Deck plywood', 0, 1) / 144).toBe(24);
  });
});

describe('Garden cottage geometry', () => {
  const { parts, facts } = layout(coop('garden'));
  const named = (name: string) => parts.filter((p) => p.name === name).map((p) => bounds(p.shape));

  it('has a 6 ft doorway with nothing in it, down to the floor', () => {
    const floor = Math.max(...named('Deck plywood').map((b) => b.max[2]));
    const doorway = box(25.75, 54.25, 0, 3.5, floor, floor + 72);
    const inTheWay = parts.filter(
      (p) => p.solid && p.assembly !== 'doors' && overlap(p.shape, doorway),
    );
    expect(inTheWay.map((p) => p.id)).toEqual([]);
  });

  it('has nothing at head height across the middle', () => {
    const floor = Math.max(...named('Deck plywood').map((b) => b.max[2]));
    const low = parts.filter((p) => {
      const b = bounds(p.shape);
      const inside = b.min[1] > 3.5 && b.max[1] < 92.5 && b.min[0] < 60 && b.max[0] > 20;
      return (
        p.assembly === 'roof-frame' && inside && b.min[2] < floor + 72 && b.max[0] - b.min[0] > 60
      );
    });
    expect(low.map((p) => p.id)).toEqual([]);
    expect(named('Ridge board')[0]!.min[2] - floor).toBeGreaterThan(84);
  });

  it('gets the peak out of an 8 ft sheet, and both side strips out of one', () => {
    for (const b of [...named('Front siding, middle'), ...named('Back siding, middle')])
      expect(b.max[2] - b.min[2]).toBeLessThanOrEqual(96);
    for (const name of ['Front siding, side', 'Back siding, side']) {
      const wide = named(name).reduce((sum, b) => sum + b.max[0] - b.min[0], 0);
      expect(wide + KERF, name).toBeLessThanOrEqual(48);
    }
  });

  it('lets the nest lid open flat against the wall between the windows', () => {
    const [lid] = named('Nest lid');
    const trim = parts.filter((p) => p.name === 'Window trim' && p.assembly === 'trim-right');
    expect(trim).toHaveLength(8);
    for (const b of trim.map((p) => bounds(p.shape)))
      expect(b.max[1] < lid!.min[1] || b.min[1] > lid!.max[1]).toBe(true);
  });

  it('staggers the roof plywood', () => {
    const [front, back] = [-12, 102];
    for (const side of [0, 1]) {
      const sheets = named('Roof sheathing').filter((b) => (b.min[0] < 39 ? 0 : 1) === side);
      const joints = sheets
        .flatMap((b) => [b.min[1], b.max[1]])
        .filter((y) => y > front && y < back);
      expect(new Set(joints).size).toBe(2);
    }
  });

  it('has more than 10% of the floor area to let air in, windows included', () => {
    const eaves = named('Eave vent mesh').reduce(
      (sum, b) => sum + (b.max[1] - b.min[1]) * (b.max[2] - b.min[2]),
      0,
    );
    // Half of each window slides open.
    expect((eaves + (5 * 12 * 18) / 2) / 144 / facts.coopFloorSqFt).toBeGreaterThan(0.1);
  });
});

describe.each(
  (['garden', 'porch'] as const).flatMap((model) =>
    ([96, 144, 192] as const).map((length) => [model, length] as const),
  ),
)('%s with a %i in run', (model, length) => {
  const { parts, facts } = layout(coop(model, { run: { kind: 'attached', length } }));
  const named = (name: string) => parts.filter((p) => p.name === name).map((p) => bounds(p.shape));
  const back = 96 + length;
  const front = model === 'porch' ? -48 : 0;
  /** Ends along the roof that are not at its front or back. */
  const joints = (boxes: ReturnType<typeof named>) => {
    const ends = boxes.flatMap((b) => [b.min[1], b.max[1]]);
    return [...new Set(ends.filter((y) => y > front - 5 && y < back + 4))];
  };
  const middles = (boxes: ReturnType<typeof named>) => boxes.map((b) => (b.min[1] + b.max[1]) / 2);

  it('joins the ridge over posts, with no span much over 8 ft', () => {
    const posts = [
      ...named('Ridge post'),
      ...named('Porch ridge post'),
      ...named('Run ridge post'),
      ...named('Run end post'),
    ];
    const at = middles(posts).sort((a, b) => a - b);
    for (const y of joints(named('Ridge board')))
      expect(Math.min(...at.map((p) => Math.abs(p - y)))).toBeLessThan(0.01);
    for (let i = 1; i < at.length; i++) expect(at[i]! - at[i - 1]!).toBeLessThanOrEqual(98);
  });

  it('joins roof plywood and fascia over rafters, and staggers the plywood', () => {
    const rafters = middles(named('Rafter'));
    const sheets = named('Roof sheathing');
    for (const y of joints([...sheets, ...named('Fascia')]))
      expect(Math.min(...rafters.map((r) => Math.abs(r - y))), String(y)).toBeLessThan(0.01);
    for (const left of [true, false]) {
      const rows = sheets.filter((b) => b.min[0] + b.max[0] < 80 === left);
      const upper = rows.filter((b) => b.max[0] - b.min[0] < 20);
      const lower = rows.filter((b) => b.max[0] - b.min[0] > 20);
      expect(upper.length * lower.length).toBeGreaterThan(0);
      expect(joints(upper).filter((y) => joints(lower).includes(y))).toEqual([]);
    }
  });

  it('opens the chicken door into the run, not the yard', () => {
    const [ramp] = named('Ramp board');
    expect(ramp!.min[1]).toBeGreaterThan(96);
    expect(ramp!.max[1]).toBeLessThan(back);
  });

  it('counts only the run behind the coop', () => {
    expect(facts.runSqFt).toBeCloseTo((80 * length) / 144);
    expect(facts.footprintSqFt).toBeCloseTo((80 * (back - front)) / 144);
  });
});

describe('Porch coop geometry', () => {
  const { parts } = layout(coop('porch'));
  const named = (name: string) => parts.filter((p) => p.name === name).map((p) => bounds(p.shape));

  it('leaves room to walk under the porch beam', () => {
    const [beam] = named('Porch front beam');
    expect(beam!.min[2]).toBeGreaterThan(80);
    expect(beam!.max[2]).toBeCloseTo(Math.max(...named('Side plate').map((b) => b.max[2])));
  });

  it('covers the joint in the front and back siding', () => {
    const joint = Math.max(...named('Front siding, middle').map((b) => b.max[2]));
    const bands = named('Band board');
    expect(bands).toHaveLength(2);
    for (const b of bands) {
      expect(b.min[2]).toBeLessThan(joint);
      expect(b.max[2]).toBeGreaterThan(joint);
    }
    for (const p of named('Peak siding')) expect(p.min[2]).toBeCloseTo(joint);
  });

  it('steps down from the door to the porch', () => {
    const [door] = named('Walk-in door');
    const step = door!.min[2] - Math.max(...named('Porch board').map((b) => b.max[2]));
    expect(step).toBeGreaterThan(0.5);
    expect(step).toBeLessThan(7);
  });
});

describe.each([96, 144, 192] as const)('Modern with a %i in run', (length) => {
  const { parts, facts } = layout(coop('modern', { run: { kind: 'attached', length } }));
  const named = (name: string) => parts.filter((p) => p.name === name).map((p) => bounds(p.shape));
  const back = 96 + length;
  const joints = (boxes: ReturnType<typeof named>) => [
    ...new Set(boxes.flatMap((b) => [b.min[1], b.max[1]]).filter((y) => y > -10 && y < back + 4)),
  ];

  it('joins roof plywood and fascia over rafters, and staggers the plywood', () => {
    const rafters = named('Rafter').map((b) => (b.min[1] + b.max[1]) / 2);
    const sheets = named('Roof sheathing');
    for (const y of joints([...sheets, ...named('Fascia')]))
      expect(Math.min(...rafters.map((r) => Math.abs(r - y))), String(y)).toBeLessThan(0.01);
    const [high, low] = [true, false].map((right) =>
      sheets.filter((b) => b.min[0] + b.max[0] > 72 === right),
    );
    expect(high!.length * low!.length).toBeGreaterThan(0);
    expect(joints(high!).filter((y) => joints(low!).includes(y))).toEqual([]);
  });

  it('carries every rafter on a plate at both sides', () => {
    const plates = [...named('Low wall plate'), ...named('High wall plate')];
    const tops = [...plates, ...named('Run top plate')];
    for (const r of named('Rafter'))
      for (const right of [true, false]) {
        const middle = (r.min[1] + r.max[1]) / 2;
        const under = tops.filter(
          (b) => b.min[0] > 36 === right && b.min[1] <= middle && b.max[1] >= middle,
        );
        expect(under.length, `rafter at ${middle}`).toBeGreaterThan(0);
      }
  });

  it('keeps the run plates level with the coop on each side', () => {
    for (const [name, right] of [
      ['Low wall plate', false],
      ['High wall plate', true],
    ] as const) {
      const top = Math.max(...named(name).map((b) => b.max[2]));
      const run = named('Run top plate').filter((b) => b.min[0] > 36 === right);
      expect(run.length).toBeGreaterThan(0);
      for (const b of run) expect(b.max[2]).toBeCloseTo(top);
    }
  });

  it('opens the chicken door into the run, on the low side', () => {
    const [ramp] = named('Ramp board');
    expect(ramp!.min[1]).toBeGreaterThan(96);
    expect(ramp!.max[1]).toBeLessThan(back);
    expect(ramp!.max[0]).toBeLessThan(36);
  });

  it('counts only the run behind the coop', () => {
    expect(facts.runSqFt).toBeCloseTo((72 * length) / 144);
    expect(facts.footprintSqFt).toBeCloseTo((72 * back) / 144);
  });
});

describe('Modern geometry', () => {
  const { parts } = layout(coop('modern'));
  const named = (name: string) => parts.filter((p) => p.name === name).map((p) => bounds(p.shape));
  const floor = Math.max(...named('Deck plywood').map((b) => b.max[2]));

  it('has a 6 ft doorway with nothing in it, down to the floor', () => {
    const doorway = box(37, 65.5, 0, 3.5, floor, floor + 72);
    const inTheWay = parts.filter(
      (p) => p.solid && p.assembly !== 'doors' && overlap(p.shape, doorway),
    );
    expect(inTheWay.map((p) => p.id)).toEqual([]);
  });

  it('gets every piece of siding out of 4x8 sheets', () => {
    for (const p of parts.filter((q) => / siding(,|$)/.test(q.name))) {
      const b = bounds(p.shape);
      expect(b.max[2] - b.min[2], p.id).toBeLessThanOrEqual(96);
    }
    const halves = named('End siding, half width');
    expect(halves).toHaveLength(2);
    expect(2 * (halves[0]!.max[0] - halves[0]!.min[0]) + KERF).toBeLessThanOrEqual(48);
  });

  it('keeps the long window whatever the others are', () => {
    for (const count of [0, 2]) {
      const windows = { type: 'shutter', size: '12x18', count } as const;
      const long = layout(coop('modern', { windows })).parts.filter(
        (p) => p.name === 'Shed window 10 x 35' && !p.unit,
      );
      expect(long).toHaveLength(1);
    }
  });

  it('stands the header of the long window on posts down to the floor', () => {
    const [header] = named('Long window header');
    const jacks = named('Long window jack');
    const nestHeader = named('Nest header')[0]!;
    expect(jacks).toHaveLength(2);
    for (const j of jacks) {
      expect(j.max[2]).toBeCloseTo(header!.min[2]);
      expect(j.min[2]).toBeCloseTo(nestHeader.max[2]);
      const below = named('Nest jack').some((n) => Math.abs(n.min[1] - j.min[1]) < 0.01);
      expect(below).toBe(true);
    }
  });

  it('falls 4 in 12, away from the nest box', () => {
    const [nest] = named('Nest lid');
    expect(nest!.min[0]).toBeGreaterThan(72);
    const [high, low] = [named('High wall plate')[1]!, named('Low wall plate')[1]!];
    // Between the points where the rafters sit on the walls.
    expect((high.max[2] - low.max[2]) / (72 - 3.5)).toBeCloseTo(1 / 3);
  });
});

describe('A-frame geometry', () => {
  const { parts } = layout(coop('aframe'));
  const find = (id: string) => parts.find((p) => p.id === `AF-${id}`)!;
  const named = (name: string) => parts.filter((p) => p.name === name);
  /** Turns parts drawn along the hinge around it. */
  const swing = (moving: Part[], [a, b]: Point, degrees: number) => {
    const [c, s] = [Math.cos((degrees * Math.PI) / 180), Math.sin((degrees * Math.PI) / 180)];
    const turn = ([x, z]: Point): Point => [
      a + (x - a) * c - (z - b) * s,
      b + (x - a) * s + (z - b) * c,
    ];
    return moving.map((p) => ({ ...p, shape: { ...p.shape, profile: p.shape.profile.map(turn) } }));
  };
  const hits = (moving: Part[], still: Part[]) =>
    moving.flatMap((m) =>
      still.filter((p) => p.solid && overlap(m.shape, p.shape)).map((p) => `${m.id} ${p.id}`),
    );

  it('opens the hatch without hitting anything', { timeout: 20_000 }, () => {
    const moving = parts.filter((p) => p.assembly === 'hatch' && p.name !== 'Gas strut' && p.solid);
    const still = parts.filter((p) => p.assembly !== 'hatch');
    // On its outer face, at the top.
    const hinge = find('HATCH').shape.profile[3]!;
    for (let a = 5; a <= 75; a += 5)
      expect(hits(swing(moving, hinge, a), still), `${a}°`).toEqual([]);
  });

  it('opens the nest lid 70 degrees between the edges of the roof', () => {
    const lid = named('Nest lid');
    const hinge = lid[0]!.shape.profile[0]!;
    const still = parts.filter((p) => /^(roof|roof-frame|hatch)$/.test(p.assembly));
    const wider = lid.map((p) => ({
      ...p,
      // Room to spare on each side.
      shape: { ...p.shape, from: p.shape.from - 3.5, to: p.shape.to + 3.5 },
    }));
    const drop = (Math.atan2(4, 14) * 180) / Math.PI;
    for (let a = 0; a <= 70; a += 5)
      expect(hits(swing(wider, hinge, a + drop), still), `${a}°`).toEqual([]);
  });

  it('sets the hatch level with the roof, under panels that lap its joints', () => {
    // Height above the slope, from any corner of a part's outline.
    const heights = (id: string) =>
      find(id).shape.profile.map(([x, z]) => Math.round((2 * x + z) * 1e6) / 1e6);
    expect(Math.max(...heights('HATCH'))).toBe(Math.max(...heights('SHEATHING-R2')));
    expect(Math.min(...heights('HATCH'))).toBe(Math.min(...heights('SHEATHING-R2')));
    const across = (name: string) => {
      const all = named(name).map((p) => bounds(p.shape));
      return [
        Math.min(...all.map((b) => b.min[1])),
        Math.max(...all.map((b) => b.max[1])),
      ] as const;
    };
    const [from, to] = across('Hatch panel');
    const [front, back] = named('Roof panel beside the hatch').map((p) => p.shape);
    expect(front!.to - from).toBeGreaterThanOrEqual(1.99);
    expect(to - back!.from).toBeGreaterThanOrEqual(1.99);
    // The rubber covers the hatch's whole width.
    expect(across('Rubber over the hatch hinge')).toEqual([from, to]);
  });

  it('cuts the hatch and each side of the roof from whole sheets and panels', () => {
    const plan = takeoff(coop('aframe'), { prices: SEED_PRICES });
    const size = (name: string) =>
      plan.sheets.flatMap((s) => s.pieces).find((p) => p.piece.name === name)!.piece.size;
    expect(Math.min(...size('Hatch plywood'))).toBeLessThanOrEqual(48);
    const length = (p: Part) => Math.max(...flatSize(p.shape).filter((n) => n !== 26));
    const metal = parts.filter((p) => p.material === 'METAL' && / panel/.test(p.name));
    // The two strips beside the hatch are ripped from one panel.
    const strips = metal.filter((p) => p.name === 'Roof panel beside the hatch');
    const widths = strips.map((p) => p.shape.to - p.shape.from);
    expect(widths[0]! + widths[1]!).toBeLessThanOrEqual(26);
    const panels: number[] = [];
    for (const need of metal
      .filter((p) => p !== strips[1])
      .map(length)
      .sort((a, b) => b - a)) {
      const at = panels.findIndex((left) => left >= need);
      if (at < 0) panels.push(96 - need);
      else panels[at]! -= need;
    }
    expect(panels).toHaveLength(plan.items.find((i) => i.sku === 'METAL-26x8')!.qty);
  });
});

describe('attached runs', () => {
  it('fit under the edge of the roof', () => {
    const beside = (d: Design) => d.run.kind === 'attached' && !MODELS[d.model].addOnRun?.roofed;
    for (const d of allRuns().filter(beside)) {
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

  it('stands a detached run clear of the ramp', () => {
    {
      const { parts } = layout(saltbox({ run: { kind: 'detached', length: 96 } }));
      const near = (run: boolean) =>
        parts
          .filter((p) => /^(run|gate)/.test(p.assembly) === run && p.material !== 'HC')
          .map((p) => bounds(p.shape));
      const coopEnd = Math.max(...near(false).map((b) => b.max[0]));
      expect(Math.min(...near(true).map((b) => b.min[0])) - coopEnd).toBeGreaterThan(30);
    }
  });

  it('count toward the footprint and the flock, and detached ones do not', () => {
    const facts = (run: Design['run'], model: 'saltbox' | 'barn' = 'saltbox') =>
      layout(coop(model, { run })).facts;
    expect(facts({ kind: 'attached', length: 96 })).toMatchObject({
      runSqFt: 64,
      footprintSqFt: 96,
    });
    expect(facts({ kind: 'detached', length: 96 })).toMatchObject({
      runSqFt: 0,
      footprintSqFt: 32,
    });
    expect(facts({ kind: 'attached', length: 192 }, 'barn')).toMatchObject({
      runSqFt: 128,
      footprintSqFt: 192,
    });
  });
});

describe('hinges, bolts and latches', () => {
  const sold = (d: Design, name: string) =>
    layout(d).parts.filter((p) => p.name === name && !p.unit);

  it.each([
    ['farmhouse', 2, 2],
    ['garden', 3, 2],
    ['modern', 3, 2],
    ['aframe', 0, 2],
    ['loft', 4, 4],
    ['saltbox', 4, 4],
    ['porch', 3, 2],
    ['barn', 6, 4],
  ] as const)('%s has %i T-hinges and %i bolts', (model, hinges, bolts) => {
    const d = coop(model);
    const { items } = takeoff(d, { prices: SEED_PRICES });
    const bought = (sku: string) => items.find((i) => i.sku === sku)?.qty ?? 0;
    expect(sold(d, 'T-hinge')).toHaveLength(hinges);
    expect(sold(d, 'Barrel bolt')).toHaveLength(bolts);
    expect([bought('THINGE'), bought('BOLT')]).toEqual([hinges, bolts]);
    const inside = model === 'saltbox' || model === 'barn' ? 2 : 0;
    expect(bought('CLIP')).toBe(bolts - inside);
    expect(bought('LATCH')).toBe(2 * d.nestBanks);
  });

  it('leaves the plates on the wall when a door opens', () => {
    for (const model of MODEL_IDS) {
      const { moves, parts } = layout(coop(model));
      const moved = new Set(moves.flatMap((m) => m.partIds));
      const fixed = parts.filter((p) => p.name === 'T-hinge' && p.id.includes('JAMB'));
      for (const p of fixed) expect(moved.has(p.id), `${model} ${p.id}`).toBe(false);
      for (const p of parts.filter((q) => q.name === 'T-hinge' && !fixed.includes(q)))
        expect(moved.has(p.id), `${model} ${p.id}`).toBe(true);
    }
  });
});

describe('Little barn geometry', () => {
  const named = (d: Design, name: string) =>
    layout(d)
      .parts.filter((p) => p.name === name)
      .map((p) => bounds(p.shape));
  const slope = ({ min, max }: Bounds) => max[0] - min[0];

  it('bends at the same place on both sides, over its beams', () => {
    const d = coop('barn');
    const beams = named(d, 'Roof beam');
    expect(beams).toHaveLength(2);
    const [left, right] = beams.sort((a, b) => a.min[0] - b.min[0]);
    expect(left!.min[0] + right!.max[0]).toBeCloseTo(96, 6);
    expect(left!.min[2]).toBeCloseTo(right!.min[2], 6);
    // Every beam and the ridge stand on posts at both ends of the coop.
    for (const beam of [...beams, ...named(d, 'Ridge board')]) {
      const posts = [...named(d, 'Beam post'), ...named(d, 'Ridge post')].filter(
        (p) =>
          Math.abs(p.max[2] - beam.min[2]) < 0.01 &&
          p.min[0] < beam.max[0] &&
          p.max[0] > beam.min[0],
      );
      expect(posts.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('cuts three pieces of roofing from a 10 ft panel', () => {
    for (const p of named(coop('barn'), 'Roof panel (third)'))
      expect(Math.hypot(slope(p), p.max[2] - p.min[2])).toBeLessThan(42);
  });

  it('carries the roof over the whole run', () => {
    for (const length of [96, 144, 192] as const) {
      const d = coop('barn', { run: { kind: 'attached', length } });
      const far = (name: string) => Math.max(...named(d, name).map((b) => b.max[1]));
      expect(far('Roof panel (third)')).toBeGreaterThan(96 + length);
      expect(named(d, 'Run ridge post')).toHaveLength(length > 96 ? 1 : 0);
    }
  });
});

describe('sizes', () => {
  it('match PRD section 7.1', () => {
    const tall = MODEL_IDS.map((id) =>
      feetAndInches(takeoff(coop(id), { prices: SEED_PRICES }).overallHeightIn),
    );
    expect(tall).toEqual([
      '8 ft 0 in',
      '8 ft 5 in',
      '8 ft 8 in',
      '8 ft 2 in',
      '8 ft 8 in',
      '8 ft 5 in',
      '9 ft 11 in',
      '9 ft 10 in',
    ]);
  });
});

it('refuses designs that cannot be built', () => {
  const run = { kind: 'attached', length: 96 } as const;
  const windows = { type: 'slider', size: '18x23', count: 3 } as const;
  for (const design of [
    coop('loft', { run }),
    coop('farmhouse', { roofShape: 'slant' }),
    coop('farmhouse', { run: { kind: 'detached', length: 96 } }),
    coop('farmhouse', { run: { kind: 'attached', length: 144 } }),
    saltbox({ run: { kind: 'attached', length: 48 } }),
    coop('porch', { run: { kind: 'detached', length: 96 } }),
    coop('porch', { windows }),
    coop('loft', { windows }),
    saltbox({ nestBanks: 2 }),
    saltbox({ roofShape: 'slant' }),
    coop('garden', { run: { kind: 'detached', length: 96 } }),
    coop('garden', { windows }),
    coop('modern', { run: { kind: 'detached', length: 96 } }),
    coop('modern', { run: { kind: 'attached', length: 48 } }),
    coop('modern', { roofShape: 'gable' }),
    coop('aframe', { roof: 'shingle' }),
    coop('aframe', { run }),
    coop('aframe', { windows: { ...windows, count: 1 } }),
  ])
    expect(() => layout(design)).toThrow(UnsupportedDesignError);
});

/** Where a point ends up when a door has turned that share of the way. */
function turning({ at, about: [kx, ky, kz], degrees }: NonNullable<Move['turn']>, share: number) {
  const angle = (share * degrees * Math.PI) / 180;
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  return (p: readonly number[]) => {
    const [x, y, z] = p.map((v, i) => v - at[i]!) as [number, number, number];
    const along = (kx * x + ky * y + kz * z) * (1 - c);
    return [
      at[0] + x * c + (ky * z - kz * y) * s + kx * along,
      at[1] + y * c + (kz * x - kx * z) * s + ky * along,
      at[2] + z * c + (kx * y - ky * x) * s + kz * along,
    ];
  };
}

/** Points inside a part, no more than 2 in apart. */
function samples({ shape }: Part) {
  const { min, max } = bounds(shape);
  const steps = [0, 1, 2].map((i) => {
    const size = max[i]! - min[i]!;
    const n = Math.ceil(size / 2);
    return Array.from({ length: n + 1 }, (_, k) => min[i]! + 0.05 + ((size - 0.1) * k) / n);
  });
  return steps[0]!
    .flatMap((x) => steps[1]!.flatMap((y) => steps[2]!.map((z) => [x, y, z])))
    .filter((p) => depth(shape, p) > 0);
}

describe('doors that open', () => {
  const all = [...MODEL_IDS.flatMap((m) => ROOFS.map((roof) => ({ ...MODELS[m].defaults, roof })))]
    .filter((d) => MODELS[d.model].roofs.includes(d.roof))
    .concat(allRuns());

  it('leaves the makers’ 12 in above the chicken door clear, for its panel', () => {
    for (const d of all) {
      const { parts } = layout(d);
      const { min, max } = bounds(parts.find((p) => p.id.endsWith('POP-DOOR'))!.shape);
      const way = box(min[0], max[0], min[1], max[1], max[2], max[2] + 12);
      const hit = parts.filter((p) => !p.id.includes('POP-DOOR') && overlap(way, p.shape));
      expect(
        hit.map((p) => p.id),
        label(d),
      ).toEqual([]);
    }
  });

  it('gives every door, lid and gate parts of its own and a way to open', () => {
    for (const d of all) {
      const { moves, parts } = layout(d);
      const moved = moves.flatMap((m) => m.partIds);
      expect(new Set(moved).size, label(d)).toBe(moved.length);
      for (const m of moves) {
        expect(m.partIds.length, `${label(d)} ${m.id}`).toBeGreaterThan(0);
        expect(Boolean(m.turn) !== Boolean(m.slide)).toBe(true);
      }
      const names = moves.map((m) => m.name);
      expect(names.filter((n) => n === 'Chicken door')).toHaveLength(1);
      const doors = parts.filter((p) => /^(Access|Walk-in) door$/.test(p.name)).map((p) => p.id);
      const gate = parts
        .filter((p) => p.assembly === 'gate' && !/^([A-Z]+-)?(JAMB|KEEPER)-/.test(p.id))
        .map((p) => p.id);
      const lids = parts.filter((p) => p.name === 'Nest lid').map((p) => p.id);
      const left = [...doors, ...gate, ...lids].filter((id) => !moved.includes(id));
      expect(left, label(d)).toEqual([]);
    }
  });

  it('opens them without hitting anything', { timeout: 20_000 }, () => {
    for (const d of all.filter((x) => x.nestBanks > 0)) {
      const { moves, parts } = layout(d);
      const solid = parts.filter((p) => p.solid);
      for (const { id, partIds, turn } of moves) {
        if (!turn) continue;
        const moving = solid.filter((p) => partIds.includes(p.id));
        const still = solid
          .filter((p) => !partIds.includes(p.id))
          .map((p) => ({ ...p, ...bounds(p.shape) }));
        const points = moving.flatMap((p) => samples(p).map((point) => ({ id: p.id, point })));
        for (const share of [0.1, 0.25, 0.4, 0.55, 0.7, 0.85, 1]) {
          const at = turning(turn, share);
          const hit = points.flatMap(({ id: mover, point }) => {
            const p = at(point);
            return still
              .filter(
                ({ min, max, shape }) =>
                  p.every((v, i) => v > min[i]! + 0.13 && v < max[i]! - 0.13) &&
                  depth(shape, p) > 0.13,
              )
              .map((q) => `${mover} x ${q.id}`);
          });
          expect([...new Set(hit)], `${label(d)} ${id} ${share}`).toEqual([]);
        }
      }
    }
  });

  it('holds up every joint in the floor plywood', () => {
    for (const m of MODEL_IDS) {
      const { parts } = layout(MODELS[m].defaults);
      const deck = parts.filter((p) => p.assembly === 'deck');
      const wood = deck.filter((p) => p.layer === 'frame').map((p) => bounds(p.shape));
      const sheets = deck.filter((p) => p.name === 'Deck plywood').map((p) => bounds(p.shape));
      for (const { min, max } of sheets)
        for (const axis of [0, 1] as const) {
          const along = axis ? 0 : 1;
          for (let at = min[along] + 0.5; at < max[along]; at += 1) {
            const held = wood.some(
              (w) =>
                w.min[along] <= at &&
                w.max[along] >= at &&
                w.min[axis] <= min[axis] + 0.01 &&
                w.max[axis] > min[axis] + 0.01,
            );
            expect(held, `${m} ${axis} at ${at}`).toBe(true);
          }
        }
    }
  });

  it('braces every gate from its bottom hinge', () => {
    for (const d of all) {
      const { parts, moves } = layout(d);
      const gate = moves.find((m) => m.id === 'gate');
      if (!gate) continue;
      const brace = parts.find((p) => p.name === 'Gate brace')!;
      const at = brace.shape.axis === 'x' ? 1 : 0;
      const lowest = brace.shape.profile.reduce((a, b) => (b[1] < a[1] ? b : a))[0];
      const { min, max } = bounds(brace.shape);
      const hinge = gate.turn!.at[at];
      expect(Math.abs(lowest - hinge), label(d)).toBeLessThan((max[at] - min[at]) / 2);
    }
  });
});

it("holds up the Garden cottage's ridge on both sides of a vent", () => {
  for (const run of [{ kind: 'none' }, { kind: 'attached', length: 96 }] as const) {
    const { parts } = layout(coop('garden', { extras: ['vent'], run }));
    const named = (name: string, wall = 'wall-back') =>
      parts.filter((p) => p.name === name && p.assembly === wall).map((p) => bounds(p.shape));
    const [ridge] = parts.filter((p) => p.name === 'Ridge board').map((p) => bounds(p.shape));
    const [post] = named('Ridge post');
    const headers = named('Vent header');
    const jacks = named('Vent jack');
    expect(post!.max[2]).toBeCloseTo(ridge!.min[2]);
    for (const header of headers) {
      expect(header.max[2]).toBeCloseTo(post!.min[2]);
      for (const jack of jacks) expect(jack.max[2]).toBeCloseTo(header.min[2]);
    }
    const studs = named('End stud').map((b) => b.min[0]);
    expect(jacks).toHaveLength(2);
    for (const jack of jacks) expect(studs).toContain(jack.min[0]);
  }
});

it("lines up the tops of the Garden cottage's windows beside a long one", () => {
  const { parts } = layout(coop('garden', { extras: ['long-window'] }));
  const tops = parts
    .filter((p) => p.material === 'WINDOW' && !p.unit && p.assembly === 'windows-right')
    .map((p) => bounds(p.shape).max[2]);
  expect(tops).toHaveLength(3);
  for (const top of tops) expect(top).toBeCloseTo(tops[0]!);
});
