import type { Design } from '../design';
import { D2X4, LUMBER_T, OUT, PLY_T, SIDING_T, SPACING, TRIM_T } from '../constants';
import { prism, rect, type box } from '../geometry';
import type { Assembly, Point } from '../types';
import {
  center,
  cut,
  ITEM,
  wallBox,
  wallRun,
  wallSheet,
  type Bay,
  type Kit,
  type Wall,
} from './kit';
import { blocks } from './walls';

/** Opening heights above the coop floor. */
export const DOOR = { sill: 6, head: 42, lap: 0.75 };
export const NEST = { floor: 18, width: 11.25, depth: 12, height: 12 };
export const POP = { width: 12, height: 14, sill: 3 };

const WINDOW_OPENING = {
  '12x18': { width: 12.25, height: 18.25 },
  '18x23': { width: 18.5, height: 23.25 },
} as const;

/** The siding cut out of the wall becomes the door. */
export function accessDoor(
  kit: Kit,
  w: Wall,
  label: string,
  bay: Bay,
  floor: number,
  top: number = DOOR.head,
) {
  const { add, id } = kit;
  const tag = `DOOR-${label}`;
  const [sill, head] = [floor + DOOR.sill, floor + top];
  blocks(kit, w, tag, 'Access door block', bay, sill, head);
  // In an end bay the door stops at the corner trim instead of lapping the stud behind it.
  const u0 = bay.from < SPACING / 2 ? bay.from + DOOR.lap : bay.from - DOOR.lap;
  const u1 = bay.to + DOOR.lap;
  const outline = rect(u0, u1, sill - DOOR.lap, head + DOOR.lap);
  w.holes.push(outline);
  add(
    `${tag}-LEAF`,
    'Access door',
    'doors',
    'T111-19/32',
    { kind: 'cut-out', from: id(w.sheetAt(center(bay))) },
    wallBox(w, [u0, u1], [0, SIDING_T], [sill - DOOR.lap, head + DOOR.lap]),
    'siding',
  );
  for (const [i, z] of [sill + 2, head - 5.5].entries())
    add(
      `${tag}-BATTEN-${i + 1}`,
      'Access door batten',
      'doors',
      'SPF-2x4',
      cut(bay.to - bay.from - 1.5),
      wallBox(w, [bay.from + 0.75, bay.to - 0.75], [-LUMBER_T, 0], [z, z + D2X4]),
      'frame',
      { note: 'cleats on cut-out siding' },
    );
}

/** Trim around a pair of doors: a strip up each outer edge, and a drip strip on the wall above. */
export function pairTrim(
  { add }: Kit,
  w: Wall,
  [left, right]: readonly [Bay, Bay],
  floor: number,
  top: number,
) {
  const out = [SIDING_T, OUT] as const;
  const [u0, u1] = [left.from - DOOR.lap, right.to + DOOR.lap];
  const [z0, z1] = [floor + DOOR.sill - DOOR.lap, floor + top + DOOR.lap];
  const strip = (id: string, assembly: Assembly, length: number, shape: ReturnType<typeof box>) =>
    add(`DOOR-TRIM-${id}`, 'Door trim', assembly, 'PINE-1x4', cut(length), shape, 'siding');
  for (const [id, u] of [
    ['L', u0],
    ['R', u1 - D2X4],
  ] as const)
    strip(id, 'doors', z1 - z0, wallBox(w, [u, u + D2X4], out, [z0, z1]));
  strip('TOP', `trim-${w.faces}`, u1 - u0, wallBox(w, [u0, u1], out, [z1, z1 + D2X4]));
}

export interface WindowSlot {
  wall: Wall;
  label: string;
  bay: Bay;
  /** Middle of the window, which is off the bay's center next to corner trim. */
  at: number;
  /** Top of the opening above the coop floor. */
  head: number;
}

export function windows(
  kit: Kit,
  slots: readonly WindowSlot[],
  { count, type, size: name }: Design['windows'],
  floor: number,
) {
  const { add, id } = kit;
  const size = WINDOW_OPENING[name];
  for (const slot of slots.slice(0, count)) {
    const { wall: w, bay, at } = slot;
    const [z0, z1] = [floor + slot.head - size.height, floor + slot.head];
    const tag = `WINDOW-${slot.label}`;
    const assembly: Assembly = `windows-${w.faces}`;
    blocks(kit, w, tag, 'Window block', bay, z0, z1);
    const u = [at - size.width / 2, at + size.width / 2] as const;
    w.holes.push(rect(...u, z0, z1));
    const shape = wallBox(w, u, [0, SIDING_T], [z0, z1]);
    if (type === 'slider') add(tag, `Window ${name}`, assembly, 'WINDOW', ITEM, shape, 'fixture');
    else {
      const source = { kind: 'cut-out', from: id(w.sheetAt(at)) } as const;
      add(`${tag}-SHUTTER`, 'Shutter', assembly, 'T111-19/32', source, shape, 'siding');
      const mesh = wallBox(w, [u[0] - 1, u[1] + 1], [-0.1, 0], [z0 - 1, z1 + 1]);
      add(`${tag}-MESH`, 'Window mesh', assembly, 'HC', ITEM, mesh, 'mesh', { solid: false });
    }
    // Top and bottom only: the window flange covers the sides, and there is no room beside it.
    for (const [i, z] of [z0 - 1 - D2X4, z1 + 1].entries())
      add(
        `${tag}-TRIM-${i ? 'TOP' : 'BOTTOM'}`,
        'Opening trim',
        `trim-${w.faces}`,
        'PINE-1x4',
        cut(21.75),
        wallBox(w, [at - 21.75 / 2, at + 21.75 / 2], [SIDING_T, OUT], [z, z + D2X4]),
        'siding',
      );
  }
}

/** Roll feet of 48 in mesh: half a foot a window, or a foot for the larger screened opening. */
export const windowMeshFt = ({ count, type, size }: Design['windows']) =>
  count * (type === 'shutter' && size === '18x23' ? 1 : 0.5);

/** Pop door with a slider on the inside face of the studs. */
export function popDoor(kit: Kit, w: Wall, bay: Bay, floor: number) {
  const u0 = center(bay) - POP.width / 2;
  const [z0, z1] = [floor + POP.sill, floor + POP.sill + POP.height];
  w.holes.push(rect(u0, u0 + POP.width, z0, z1));
  blocks(kit, w, 'POP', 'Pop door block', bay, z0, z1);
  kit.add(
    'POP-SLIDER',
    'Pop door slider',
    'pop-door',
    'CDX-15/32',
    ITEM,
    wallBox(w, [u0 - 1, u0 + POP.width + 1], [-D2X4 - PLY_T, -D2X4], [z0 - 1, z1 + 1]),
    'fixture',
  );
}

/** Ramp from a pop door in a wall facing right, down to the ground. */
export function ramp({ add }: Kit, bay: Bay, x: number, floor: number, length: number) {
  const u0 = center(bay) - POP.width / 2;
  const top: Point = [x, floor + POP.sill];
  const run = Math.sqrt(length ** 2 - top[1] ** 2);
  const [rc, rs] = [run / length, top[1] / length];
  /** Point at distance s down the ramp and t above its lower face. */
  const at = (s: number, t: number): Point => [top[0] + s * rc + t * rs, top[1] - s * rs + t * rc];
  const slab = (s0: number, s1: number, t0: number, t1: number) =>
    prism('y', u0, u0 + POP.width, [at(s0, t0), at(s1, t0), at(s1, t1), at(s0, t1)]);
  add('RAMP', 'Ramp board', 'ramp', 'CDX-15/32', ITEM, slab(0, length, 0, PLY_T), 'fixture');
  for (let i = 0; i < 5; i++) {
    const s = 6 + i * 11;
    add(
      `RAMP-CLEAT-${i + 1}`,
      'Ramp cleat',
      'ramp',
      'PINE-1x4',
      cut(POP.width),
      slab(s, s + D2X4, PLY_T, PLY_T + TRIM_T),
      'fixture',
      { note: 'ramp board from nest-box plywood' },
    );
  }
}

/** Two boxes hung outside one bay. Banks are 24 in apart, so they fit side by side. */
export function nestBank(kit: Kit, w: Wall, label: string, bay: Bay, floor: number) {
  const tag = `NEST-${label}`;
  const nest = (id: string, name: string, shape: ReturnType<typeof wallBox>) =>
    kit.add(`${tag}-${id}`, name, 'nests', 'CDX-15/32', ITEM, shape, 'fixture');
  const z = floor + NEST.floor;
  blocks(kit, w, tag, 'Nest block', bay, z, z + NEST.height);
  w.holes.push(rect(bay.from, bay.to, z, z + NEST.height));
  kit.add(
    `${tag}-LIP`,
    'Nest lip',
    'nests',
    'PINE-1x4',
    cut(bay.to - bay.from),
    wallBox(w, [bay.from, bay.to], [-D2X4, TRIM_T - D2X4], [z, z + D2X4]),
    'fixture',
  );
  const middle = nestCenter(bay);
  const width = 2 * NEST.width + 3 * PLY_T;
  const [u0, v0] = [middle - width / 2, SIDING_T];
  const vEnd = v0 + NEST.depth;
  nest('BOTTOM', 'Nest bottom', wallBox(w, [u0, u0 + width], [v0, vEnd + PLY_T], [z - PLY_T, z]));
  nest('BACK', 'Nest back', wallBox(w, [u0, u0 + width], [vEnd, vEnd + PLY_T], [z, z + 12]));
  for (const i of [0, 1, 2]) {
    const u = u0 + i * (NEST.width + PLY_T);
    nest(
      `SIDE-${i + 1}`,
      'Nest side',
      wallRun(w, u, u + PLY_T, [
        [v0, z],
        [vEnd, z],
        [vEnd, z + 12],
        [v0, z + 14],
      ]),
    );
  }
  const lid = (v: number) => z + 14 - ((v - v0) * 2) / NEST.depth;
  const lidEnd = vEnd + 2.5;
  nest(
    'LID',
    'Nest lid',
    wallRun(w, middle - 12, middle + 12, [
      [v0, lid(v0)],
      [lidEnd, lid(lidEnd)],
      [lidEnd, lid(lidEnd) + PLY_T],
      [v0, lid(v0) + PLY_T],
    ]),
  );
}

/** Middle of the 24 in grid space a bay is in. */
const nestCenter = (bay: Bay) => Math.floor(center(bay) / SPACING) * SPACING + SPACING / 2;

/** Corner trim a nest bank in an end bay has to be notched into, by height. */
export const nestNotch = (floor: number): readonly [number, number] => [
  floor + NEST.floor - PLY_T,
  floor + NEST.floor + 14 + PLY_T,
];

export function roost(
  { add }: Kit,
  tag: string,
  shape: ReturnType<typeof wallSheet>,
  length: number,
) {
  add(tag, 'Roost', 'roost', 'SPF-2x4', cut(length), shape, 'fixture', { note: 'broad face up' });
}
