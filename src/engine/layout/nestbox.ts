import type { Design } from '../design';
import { D2X3, D2X4, LUMBER_T, OUT, PLY_T, SIDING_T, TRIM_T } from '../constants';
import type { Assembly, Point } from '../types';
import { lidLatch } from './fittings';
import { cut, ITEM, lidSeal, lifts, wallBox, wallRun, type Kit, type Wall } from './kit';

/** One long box with a lid, hung on the outside of a wall and finished like it. */
export interface NestBox {
  /** Along the wall. */
  middle: number;
  count: number;
  /** Top of the boxes' floor, above the ground. */
  z: number;
  /** Bottom edge of the wall's siding, which the box reaches down to. */
  bottom: number;
  roof: Design['roof'];
  /** Start of its part ids, if the coop has another one. */
  tag?: string;
  /** Depth of the wall's studs, if not a 2x4's. */
  wall?: number;
}

const NEST = { width: 15, depth: 14, back: 12, front: 8 };
/** The front stops a little lower, where the slope of the lid meets its outer face. */
const FRONT = 7.75;
const V0 = SIDING_T;
const V1 = V0 + NEST.depth;
const DROP = (NEST.back - NEST.front) / NEST.depth;
const COS = 1 / Math.hypot(1, DROP);
const LID_REACH = V1 + OUT + 1.25;
/** Length of the lid down its slope. */
const LID = (LID_REACH - V0) / COS;
/** Roofing on the lid comes from the coop's own panels. */
export const LID_ROOF_IN = 40;

/** Clear length of the opening into the boxes. */
export const nestOpening = (count: number) => count * NEST.width + (count - 1) * PLY_T;

/**
 * An opening without studs in it: a doubled 2x4 header on two jacks, each beside a full stud. The
 * wall's own studs carry on above it.
 */
export function nestFrame({ add }: Kit, w: Wall, floor: number, height: number, spec: NestBox) {
  const { middle, z, tag: start = 'NEST' } = spec;
  const half = nestOpening(spec.count) / 2;
  const [u0, u1] = [middle - half, middle + half];
  const head = z + NEST.back;
  const base = floor + LUMBER_T;
  const thick = [-D2X4, 0] as const;
  const wood = (tag: string, name: string, length: number, shape: ReturnType<typeof wallBox>) =>
    add(`${start}-${tag}`, name, w.assembly, 'SPF-2x4', cut(length), shape, 'frame');
  for (const [i, u] of [u0 - LUMBER_T, u1].entries()) {
    const stud = i ? u + LUMBER_T : u - LUMBER_T;
    const top = floor + height - LUMBER_T;
    const full = wallBox(w, [stud, stud + LUMBER_T], thick, [base, top]);
    wood(`STUD-${i + 1}`, 'Side stud', top - base, full);
    wood(
      `JACK-${i + 1}`,
      'Nest jack',
      head - base,
      wallBox(w, [u, u + LUMBER_T], thick, [base, head]),
    );
  }
  const across = [u0 - LUMBER_T, u1 + LUMBER_T] as const;
  for (const [i, v] of [-LUMBER_T, -D2X4].entries())
    wood(
      `HEADER-${i + 1}`,
      'Nest header',
      across[1] - across[0],
      wallBox(w, across, [v, v + LUMBER_T], [head, head + D2X4]),
    );
  wood('SILL', 'Nest sill', u1 - u0, wallBox(w, [u0, u1], thick, [z - LUMBER_T, z]));
  // Keeps the bedding in the boxes.
  const lip = wallBox(w, [u0, u1], [-D2X4, TRIM_T - D2X4], [z, z + D2X4]);
  add(`${start}-LIP`, 'Nest lip', `nests-${w.faces}`, 'PINE-1x4', cut(u1 - u0), lip, 'fixture');
  return { opening: [u0, u1] as const, top: head, header: head + D2X4 };
}

export function nestBox(kit: Kit, w: Wall, spec: NestBox) {
  const { add } = kit;
  const { middle, count, z, bottom, roof, wall = D2X4, tag: start = 'NEST' } = spec;
  const assembly: Assembly = `nests-${w.faces}`;
  const half = nestOpening(count) / 2;
  const [u0, u1] = [middle - half, middle + half];
  const [e0, e1] = [u0 - SIDING_T, u1 + SIDING_T];
  const outer = V1 + SIDING_T;
  /** Underside of the lid. */
  const under = (v: number) => z + NEST.back - (v - V0) * DROP;

  // A frame under the boxes, screwed to the wall, with a cleat below it at each end. The end panels
  // are screwed to all three, so they work as brackets.
  const wood = (tag: string, name: string, length: number, shape: ReturnType<typeof wallBox>) =>
    add(`${start}-${tag}`, name, assembly, 'SPF-2x3', cut(length), shape, 'frame');
  const top = z - PLY_T;
  const low = top - D2X3;
  for (const [i, v] of [V0, V1 - LUMBER_T].entries()) {
    const rail = wallBox(w, [u0, u1], [v, v + LUMBER_T], [low, top]);
    wood(`RAIL-${i + 1}`, 'Nest frame rail', u1 - u0, rail);
  }
  for (const [i, u] of [u0, u1 - LUMBER_T].entries()) {
    const arm = [V0 + LUMBER_T, V1 - LUMBER_T] as const;
    const thick = [u, u + LUMBER_T] as const;
    wood(`ARM-${i + 1}`, 'Nest frame arm', arm[1] - arm[0], wallBox(w, thick, arm, [low, top]));
    const cleat = wallBox(w, thick, [V0, V0 + D2X3], [bottom, low]);
    wood(`CLEAT-${i + 1}`, 'Nest cleat', low - bottom, cleat);
  }

  for (const [i, u] of [e0, u1].entries())
    add(
      `${start}-END-${i + 1}`,
      'Nest box end',
      assembly,
      'T111-19/32',
      {
        kind: 'blank',
        id: `${start}-ends`,
        name: 'Nest box end pair',
        length: z + NEST.back - bottom,
      },
      wallRun(w, u, u + SIDING_T, [
        [V0, bottom],
        [V1, bottom],
        [V1, under(V1)],
        [V0, under(V0)],
      ]),
      'siding',
      { note: 'both from one piece; top slopes from 12 in to 8 in above the nest floor' },
    );
  const face = [
    z + FRONT - bottom,
    wallBox(w, [e0, e1], [V1, outer], [bottom, z + FRONT]),
  ] as const;
  add(`${start}-FRONT`, 'Nest box front', assembly, 'T111-19/32', cut(face[0]), face[1], 'siding');

  const ply = (tag: string, name: string, shape: ReturnType<typeof wallBox>) =>
    add(`${start}-${tag}`, name, assembly, 'CDX-15/32', ITEM, shape, 'fixture');
  ply('FLOOR', 'Nest floor', wallBox(w, [u0, u1], [V0, V1], [top, z]));
  const inside = TRIM_T - wall;
  for (let i = 1; i < count; i++) {
    const u = u0 + i * (NEST.width + PLY_T) - PLY_T;
    const outline: Point[] = [
      [0, z],
      [V1, z],
      [V1, under(V1)],
      [V0, under(V0)],
      [inside, under(V0)],
      [inside, z],
    ];
    ply(`DIVIDER-${i}`, 'Nest divider', wallRun(w, u, u + PLY_T, outline));
  }

  const lidHalf = (e1 - e0) / 2 + 1;
  const sheet = (from: number, thick: number): Point[] => [
    [V0, under(V0) + from / COS],
    [LID_REACH, under(LID_REACH) + from / COS],
    [LID_REACH, under(LID_REACH) + (from + thick) / COS],
    [V0, under(V0) + (from + thick) / COS],
  ];
  ply('LID', 'Nest lid', wallRun(w, middle - lidHalf, middle + lidHalf, sheet(0, PLY_T)));
  const roofing = roof === 'metal' ? 'METAL' : 'SHINGLE';
  const cover = roof === 'shingle' ? 'Nest lid shingles' : 'Nest lid panel';
  for (const [i, u] of [middle - lidHalf, middle + lidHalf - 26].entries()) {
    const shape = wallRun(w, u, u + 26, sheet(PLY_T + i * 0.1, 0.1));
    const loose = { solid: false };
    add(`${start}-LID-ROOF-${i + 1}`, cover, assembly, roofing, ITEM, shape, 'fixture', loose);
  }
  // Gives the lid's hinges solid wood to hold on to, above the joint where rain could get in.
  const hinge = under(V0) + (PLY_T + 0.2) / COS;
  const board = wallBox(w, [e0, e1], [SIDING_T, OUT], [hinge, hinge + D2X4]);
  add(
    `${start}-HINGE-BOARD`,
    'Nest hinge board',
    assembly,
    'PINE-1x4',
    cut(e1 - e0),
    board,
    'siding',
  );
  const over = { z: under(V0) + (PLY_T + 0.3) / COS, drop: DROP };
  lidSeal(kit, w, `${start}-LID-SEAL`, assembly, [e0, e1], over);

  const trim = (tag: string, length: number, u: readonly [number, number], z0: number) =>
    add(
      `${start}-TRIM-${tag}`,
      'Nest box trim',
      assembly,
      'PINE-1x4',
      cut(length),
      wallBox(w, u, [outer, outer + TRIM_T], [z0, tag[0] === 'S' ? z0 + length : z0 + D2X4]),
      'siding',
    );
  trim('SIDE-1', face[0], [e0, e0 + D2X4], bottom);
  trim('SIDE-2', face[0], [e1 - D2X4, e1], bottom);
  const between = [e0 + D2X4, e1 - D2X4] as const;
  trim('BOTTOM', between[1] - between[0], between, bottom);
  trim('TOP', between[1] - between[0], between, z + FRONT - D2X4);
  const edge = under(LID_REACH);
  for (const [i, u] of [middle - 12, middle + 12].entries())
    lidLatch(kit, w, {
      tag: `${start}-LATCH-${i + 1}`,
      strike: `${start}-LID-STRIKE-${i + 1}`,
      assembly,
      u,
      top: z + FRONT - 0.4,
      v: outer + TRIM_T,
      lid: { v: LID_REACH, z: [edge, edge + (PLY_T + 0.2) / COS] },
    });
  lifts(
    kit,
    w,
    {
      id: start === 'NEST' ? 'nest-lid' : `nest-lid-${w.faces}`,
      name: start === 'NEST' ? 'Nest box lid' : 'Left nest box lid',
      parts: RegExp(`^${start}-LID(-(ROOF|STRIKE)-\\d)?$`),
    },
    hinge,
  );
}
export { LID as NEST_LID_LENGTH };
