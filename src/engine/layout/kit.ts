import { LUMBER_T, OUT, SIDING_T } from '../constants';
import { box, prism } from '../geometry';
import type { Assembly, Layer, Material, Part, Point, Prism, Source } from '../types';

export interface Bay {
  from: number;
  to: number;
}
export const center = (b: Bay) => (b.from + b.to) / 2;

/** Clear spaces between studs, given each stud's near face. */
export const baysBetween = (studs: readonly number[]): Bay[] =>
  studs.slice(0, -1).map((at, i) => ({ from: at + LUMBER_T, to: studs[i + 1]! }));

export type Side = 'front' | 'back' | 'left' | 'right';

/**
 * A wall seen from outside. `u` runs along it (x for front and back, y for the sides), and `v`
 * points outward from the outer face of its framing, so studs lie at v -3.5 to 0.
 */
export interface Wall {
  faces: Side;
  /** Where v = 0 is, along the wall's normal. */
  at: number;
  assembly: Assembly;
  /** Id of the siding sheet at `u`, for doors and shutters cut out of it. */
  sheetAt(u: number): string;
  /** Openings to cut from the siding, as (u, z) outlines. */
  holes: Point[][];
}

export const wall = (
  faces: Side,
  at: number,
  assembly: Assembly,
  sheetAt: (u: number) => string = () => '',
): Wall => ({ faces, at, assembly, sheetAt, holes: [] });

const outward = (w: Wall) => (w.faces === 'front' || w.faces === 'left' ? -1 : 1);
const alongX = (w: Wall) => w.faces === 'front' || w.faces === 'back';

/** The two v positions as world coordinates, lowest first. */
function across(w: Wall, v0: number, v1: number): [number, number] {
  const [a, b] = [w.at + outward(w) * v0, w.at + outward(w) * v1];
  return a < b ? [a, b] : [b, a];
}

export function wallBox(
  w: Wall,
  [u0, u1]: readonly [number, number],
  [v0, v1]: readonly [number, number],
  [z0, z1]: readonly [number, number],
): Prism {
  const [a, b] = across(w, v0, v1);
  return alongX(w) ? box(u0, u1, a, b, z0, z1) : box(a, b, u0, u1, z0, z1);
}

/** A sheet lying on the wall, outlined in (u, z). */
export function wallSheet(
  w: Wall,
  [v0, v1]: readonly [number, number],
  outline: readonly Point[],
  holes: readonly (readonly Point[])[] = [],
): Prism {
  const [a, b] = across(w, v0, v1);
  return prism(alongX(w) ? 'y' : 'x', a, b, outline, holes);
}

/** A shape running along the wall, outlined in (v, z). */
export const wallRun = (w: Wall, u0: number, u1: number, outline: readonly Point[]): Prism =>
  prism(
    alongX(w) ? 'x' : 'y',
    u0,
    u1,
    outline.map(([v, z]) => [w.at + outward(w) * v, z]),
  );

export const cut = (length: number): Source => ({ kind: 'cut', length });
export const ITEM: Source = { kind: 'item' };

/**
 * A rubber strip over the joint behind a nest lid. It is screwed to the face of the hinge board and
 * lies on the lid, so rain runs across the hinge and the lid can still open.
 */
export function lidSeal(
  { add }: Kit,
  w: Wall,
  id: string,
  assembly: Assembly,
  [u0, u1]: readonly [number, number],
  /** Height of the lid's top at the siding, and how fast it falls away from the wall. */
  lid: { z: number; drop: number },
) {
  const top = (v: number) => lid.z - (v - SIDING_T) * lid.drop;
  const [thick, reach] = [0.08, OUT + 3];
  const shape = wallRun(w, u0, u1, [
    [OUT, top(OUT) + 2],
    [OUT, top(OUT)],
    [reach, top(reach)],
    [reach, top(reach) + thick],
    [OUT + thick, top(OUT) + thick],
    [OUT + thick, top(OUT) + 2],
  ]);
  add(id, 'Nest lid seal', assembly, 'RUBBER', ITEM, shape, 'fixture', { solid: false });
}

/** Black strap hinges, latches and handles, drawn as flat plates on the face of a wall or door. */
export function hardware(
  { add }: Kit,
  w: Wall,
  tag: string,
  name: string,
  assembly: Assembly,
  shape: { u: readonly [number, number]; z: readonly [number, number]; v: number },
) {
  const plate = wallBox(w, shape.u, [shape.v, shape.v + 0.2], shape.z);
  add(tag, name, assembly, 'STEEL', ITEM, plate, 'fixture', { solid: false });
}

export type Add = (
  id: string,
  name: string,
  assembly: Assembly,
  material: Material,
  source: Source,
  shape: Prism,
  layer: Layer,
  extra?: { solid?: boolean; note?: string; unit?: string },
) => void;

export interface Kit {
  parts: Part[];
  add: Add;
  /** Full id of a part, such as COT-RAFTER-1. */
  id(tag: string): string;
}

export function startKit(prefix: string): Kit {
  const parts: Part[] = [];
  const id = (tag: string) => `${prefix}-${tag}`;
  const add: Add = (tag, name, assembly, material, source, shape, layer, extra = {}) => {
    const { solid = true, note, unit } = extra;
    const part = { id: id(tag), name, assembly, material, source, shape, layer, solid };
    parts.push({ ...part, ...(note ? { note } : {}), ...(unit ? { unit: id(unit) } : {}) });
  };
  return { parts, add, id };
}

const QUARTER_TURN: Record<Side, Side> = {
  left: 'front',
  front: 'right',
  right: 'back',
  back: 'left',
};

/** Adds parts to `kit` turned a quarter on a `size` x `size` footprint, so the left wall faces front. */
export function turned(kit: Kit, size: number): Kit {
  const turn = ({ axis, from, to, profile, holes = [] }: Prism): Prism => {
    const each = (f: (p: Point) => Point) => [profile.map(f), holes.map((h) => h.map(f))] as const;
    switch (axis) {
      case 'x':
        return prism('y', from, to, ...each(([y, z]) => [size - y, z]));
      case 'y':
        return prism('x', size - to, size - from, ...each((p) => p));
      case 'z':
        return prism('z', from, to, ...each(([x, y]) => [size - y, x]));
    }
  };
  const move = (assembly: Assembly) =>
    assembly.replace(/(?<=-)(front|back|left|right)$/, (s) => QUARTER_TURN[s as Side]) as Assembly;
  return {
    ...kit,
    add: (tag, name, assembly, material, source, shape, layer, extra) =>
      kit.add(tag, name, move(assembly), material, source, turn(shape), layer, extra),
  };
}
