import { OUT, SIDING_T } from '../constants';
import { rect } from '../geometry';
import type { Assembly, Point, Prism } from '../types';
import { ITEM, wallBox, wallPost, wallRun, wallSheet, type Kit, type Wall } from './kit';

/** Black hinges, bolts and latches, drawn as they are sold. */
type Span = readonly [number, number];
type Toward = 1 | -1;

/** Eight sides read as round at this size. */
const round = (a: number, b: number, r: number): Point[] =>
  Array.from({ length: 8 }, (_, i) => {
    const turn = ((2 * i + 1) * Math.PI) / 8;
    return [a + r * Math.cos(turn), b + r * Math.sin(turn)];
  });
/** The top of a tube that sits on a plate at `out`. */
const tube = (out: number, r: number): Point[] => [
  [out, -r],
  [out + r, -r],
  [out + 1.7 * r, -0.5 * r],
  [out + 1.7 * r, 0.5 * r],
  [out + r, r],
  [out, r],
];

const PLATE = 0.12;
const SCREW = 0.15;

function steel(kit: Kit, name: string, assembly: Assembly, whole: string) {
  return (tag: string, shape: Prism) =>
    kit.add(tag, name, assembly, 'STEEL', ITEM, shape, 'fixture', {
      solid: false,
      ...(tag === whole ? {} : { unit: whole }),
    });
}

interface THinges {
  /** Start of the ids of everything on the door, which swings with it. */
  tag: string;
  assembly: Assembly;
  /** Edge of the door that turns. */
  edge: number;
  toward: Toward;
  heights: readonly number[];
  /** Face that they are screwed to. */
  v?: number;
}

/** 6 in T-hinges: a tapered strap on the door and an upright plate beside it. */
export function tHinges(kit: Kit, w: Wall, spec: THinges) {
  const { tag, assembly, edge, toward, heights, v = OUT } = spec;
  heights.forEach((z, i) => {
    const whole = `${tag}-HINGE-${i + 1}`;
    const add = steel(kit, 'T-hinge', assembly, whole);
    const at = (along: number, up: number): Point => [edge + toward * along, z + up];
    const face: Span = [v, v + PLATE];
    const strap = [
      at(0.15, -0.95),
      at(5.2, -0.45),
      at(5.8, -0.4),
      at(6.05, 0),
      at(5.8, 0.4),
      at(5.2, 0.45),
      at(0.15, 0.95),
    ];
    const screws = (list: readonly Point[]) =>
      list.map(([a, b]) => {
        const [u, up] = at(a, b);
        return round(u, up, SCREW);
      });
    add(
      whole,
      wallSheet(
        w,
        face,
        strap,
        screws([
          [1.2, -0.5],
          [1.2, 0.5],
          [3, 0],
          [5.3, 0],
        ]),
      ),
    );
    add(`${whole}-PIN`, wallPost(w, [z - 2.1, z + 2.1], round(edge, v + 0.2, 0.25)));
    const plate = [at(-0.15, -2.1), at(-1.45, -2.1), at(-1.45, 2.1), at(-0.15, 2.1)];
    const beside = screws([
      [-0.9, -1.6],
      [-1, -0.6],
      [-1, 0.6],
      [-0.9, 1.6],
    ]);
    // Stays on the wall when the door opens.
    add(`JAMB-${whole}`, wallSheet(w, face, plate, beside));
  });
}

/** Extrudes an outline in (out from the face, across the bolt) between two points along the bolt. */
type Along = (from: number, to: number, outline: readonly Point[]) => Prism;

interface Bolt {
  /** Id of the part on the door, which swings with it. */
  tag: string;
  /** Id of the part that the bolt slides into. Without one it goes into a hole in the framing. */
  keeper?: string;
  assembly: Assembly;
  /** Where the door ends, along the bolt, and the way the bolt slides to lock. */
  joint: number;
  toward: Toward;
  /** How far the rod reaches past the joint, where there is no keeper to hide it. */
  reach?: number;
}

/** A 4 in barrel bolt, shut. */
function bolt(
  kit: Kit,
  along: Along,
  { tag, keeper, assembly, joint, toward, reach = -0.1 }: Bolt,
) {
  const add = steel(kit, 'Barrel bolt', assembly, tag);
  const run = (a: number, b: number, outline: readonly Point[]) => {
    const [from, to] = [joint + toward * a, joint + toward * b];
    return along(Math.min(from, to), Math.max(from, to), outline);
  };
  add(tag, run(-3.3, -0.1, rect(0, PLATE, -0.75, 0.75)));
  add(`${tag}-BARREL`, run(-2.2, -0.15, tube(PLATE, 0.36)));
  add(`${tag}-END`, run(-3.25, -2.95, tube(PLATE, 0.36)));
  add(`${tag}-ROD`, run(-3.45, reach, round(0.4, 0, 0.22)));
  add(`${tag}-KNOB`, run(-2.75, -2.35, rect(0.3, 0.75, -1.15, 0)));
  if (!keeper) return;
  add(keeper, run(0.1, 0.9, rect(0, PLATE, -0.75, 0.75)));
  add(`${keeper}-CAP`, run(0.15, 0.85, tube(PLATE, 0.36)));
}

/** Level bolts on the outside of a door, at each height. */
export function bolts(
  kit: Kit,
  w: Wall,
  spec: Omit<Bolt, 'keeper'> & {
    heights: readonly number[];
    v?: number;
    /** Start of the keepers' ids, if they are on something that moves too. */
    keepers?: string;
  },
) {
  const { tag, heights, v = OUT, keepers = `KEEPER-${tag}` } = spec;
  heights.forEach((z, i) => {
    const along: Along = (from, to, outline) =>
      wallRun(
        w,
        from,
        to,
        outline.map(([out, up]) => [v + out, z + up]),
      );
    bolt(kit, along, {
      ...spec,
      tag: `${tag}-LATCH-${i + 1}`,
      keeper: `${keepers}-KEEPER-${i + 1}`,
    });
  });
}

/** On the inside of the second of two doors, one bolt up into the header and one into the floor. */
export function insideBolts(
  kit: Kit,
  w: Wall,
  { tag, u, z, v }: { tag: string; u: number; z: Span; v: number },
) {
  const along: Along = (from, to, outline) =>
    wallPost(
      w,
      [from, to],
      outline.map(([out, side]) => [u + side, v - out]),
    );
  const assembly = 'doors';
  bolt(kit, along, { tag: `${tag}-INSIDE-BOLT-1`, assembly, joint: z[0], toward: -1, reach: 0.75 });
  bolt(kit, along, { tag: `${tag}-INSIDE-BOLT-2`, assembly, joint: z[1], toward: 1, reach: 0.75 });
}

/** Two small hinges on a window shutter, and a bolt that slides up into the trim above it. */
export function shutterFittings(
  kit: Kit,
  w: Wall,
  { tag, u, z }: { tag: string; u: Span; z: Span },
) {
  const assembly: Assembly = `windows-${w.faces}`;
  const v = SIDING_T;
  for (const [i, at] of [z[0] + 2.5, z[1] - 2.5].entries()) {
    const whole = `${tag}-SHUTTER-HINGE-${i + 1}`;
    const add = steel(kit, 'Small hinge', assembly, whole);
    const high: Span = [at - 1, at + 1];
    add(whole, wallBox(w, [u[0] + 0.1, u[0] + 1.2], [v, v + PLATE], high));
    add(`${whole}-PIN`, wallPost(w, high, round(u[0], v + 0.12, 0.15)));
    add(`JAMB-${whole}`, wallBox(w, [u[0] - 0.6, u[0] - 0.1], [v, v + PLATE], high));
  }
  const along: Along = (from, to, outline) =>
    wallPost(
      w,
      [from, to],
      outline.map(([out, side]) => [u[1] - 1.2 + side, v + out]),
    );
  const fixed = { tag: `${tag}-SHUTTER-BOLT`, assembly, joint: z[1], toward: 1 } as const;
  bolt(kit, along, { ...fixed, reach: 1.1 });
}

/** Two bolts across the low joint of a roof hatch, whose face runs along y. */
export function hatchBolts(
  kit: Kit,
  along: Along,
  ends: readonly (readonly [joint: number, toward: Toward])[],
) {
  ends.forEach(([joint, toward], i) =>
    bolt(kit, along, {
      tag: `HATCH-LATCH-${i + 1}`,
      keeper: `KEEPER-HATCH-${i + 1}`,
      assembly: 'hatch',
      joint,
      toward,
    }),
  );
}

/** A toggle latch that pulls a lid down: a lever on the box and a hook over a catch on the lid. */
export function lidLatch(
  kit: Kit,
  w: Wall,
  spec: {
    tag: string;
    /** Id of the catch, which lifts with the lid. */
    strike: string;
    assembly: Assembly;
    u: number;
    /** Top of the plate, and the face it is on. */
    top: number;
    v: number;
    /** Front edge of the lid. */
    lid: { v: number; z: Span };
  },
) {
  const { tag, strike, assembly, u, top, v, lid } = spec;
  const add = steel(kit, 'Lid latch', assembly, tag);
  const wide = (half: number): Span => [u - half, u + half];
  const edge = lid.v + PLATE;
  add(tag, wallBox(w, wide(0.7), [v, v + PLATE], [top - 2.6, top]));
  add(
    `${tag}-LEVER`,
    wallRun(w, ...wide(0.45), [
      [v + PLATE, top - 2.9],
      [v + 0.4, top - 2.9],
      [v + 0.7, top - 1],
      [v + PLATE, top - 0.8],
    ]),
  );
  const middle = (lid.z[0] + lid.z[1]) / 2;
  add(
    `${tag}-HOOK`,
    wallRun(w, ...wide(0.3), [
      [v + 0.5, top - 1.4],
      [v + 0.65, top - 1.4],
      [edge + 0.2, middle - 0.1],
      [edge + 0.2, middle + 0.15],
      [edge, middle + 0.15],
      [edge, middle - 0.1],
    ]),
  );
  add(strike, wallBox(w, wide(0.6), [lid.v, edge], lid.z));
}
