import { D2X4, DECK_PLY_T, LEG_LENGTH, LUMBER_T, PAVER_T } from '../constants';
import { box, prism } from '../geometry';
import { cut, ITEM, type Kit } from './kit';

/** Pavers are set flush with the ground, which is z = 0. */
export function paver({ add }: Kit, tag: string, x: number, y: number, assembly: 'base' | 'run' | 'porch') {
  const shape = box(x - 6, x + 6, y - 6, y + 6, -PAVER_T, 0);
  add(`PAVER-${tag}`, 'Paver', assembly, 'PAVER', ITEM, shape, 'fixture');
}

/** 4x4 legs, one paver each. `xs` and `ys` are the near faces. */
export function legs(
  kit: Kit,
  xs: readonly number[],
  ys: readonly number[],
  length: number = LEG_LENGTH,
) {
  const sides = ys.length === 2 ? ['F', 'B'] : ['F', 'M', 'B'];
  xs.forEach((x, i) =>
    ys.forEach((y, j) => {
      const tag = `${sides[j]}${i + 1}`;
      const shape = box(x, x + D2X4, y, y + D2X4, 0, length);
      kit.add(`LEG-${tag}`, 'Leg', 'base', 'PT-4x4', cut(length), shape, 'frame');
      paver(kit, tag, x + D2X4 / 2, y + D2X4 / 2, 'base');
    }),
  );
}

/** 45° braces from the corner legs up to the deck frame, two on each side of the coop. */
export function legBraces({ add }: Kit, W: number, D: number, legLength: number, length = 24) {
  const top = legLength - D2X4;
  const reach = length * Math.SQRT1_2;
  const inner = reach - D2X4 * Math.SQRT2;
  const sides = [
    ['F', 'y', 0, W],
    ['B', 'y', D - LUMBER_T, W],
    ['L', 'x', 0, D],
    ['R', 'x', W - LUMBER_T, D],
  ] as const;
  for (const [side, axis, from, width] of sides)
    for (const far of [false, true]) {
      const at = (d: number): number => (far ? width - 1.5 - d : 1.5 + d);
      add(
        `BRACE-${side}${far ? 2 : 1}`,
        'Leg brace',
        'base',
        'PT-2x4',
        cut(length),
        prism(axis, from, from + LUMBER_T, [
          [at(0), top - reach],
          [at(reach), top],
          [at(inner), top],
          [at(0), top - inner],
        ]),
        'frame',
        { note: '45° both ends' },
      );
    }
}

/** A frame around the feet of the legs, so they can't spread or lean. `ties` run front to back. */
export function baseFrame({ add }: Kit, W: number, D: number, ties: readonly number[]) {
  const z = [0, D2X4] as const;
  for (const [i, y] of [0, D - LUMBER_T].entries()) {
    const shape = box(0, W, y, y + LUMBER_T, ...z);
    add(`BASE-RAIL-${'FB'[i]}`, 'Base rail', 'base', 'PT-2x4', cut(W), shape, 'frame');
  }
  ties.forEach((x, i) => {
    const shape = box(x, x + LUMBER_T, LUMBER_T, D - LUMBER_T, ...z);
    add(`BASE-TIE-${i + 1}`, 'Base tie', 'base', 'PT-2x4', cut(D - 3), shape, 'frame');
  });
}

export interface DeckSpec {
  x: readonly [number, number];
  y: readonly [number, number];
  /** Which way the rims run. Joists cross them. */
  rims: 'x' | 'y';
  /** Near face of each joist, along the rims. */
  joists: readonly number[];
  /** Top of the framing. */
  top: number;
  /** Where the plywood is cut, as rectangles. */
  sheets: readonly (readonly [number, number, number, number])[];
}

export function deck({ add }: Kit, { x, y, rims, joists, top, sheets }: DeckSpec) {
  const z = [top - D2X4, top] as const;
  const [along, over] = rims === 'x' ? [x, y] : [y, x];
  const board = (a0: number, a1: number, o0: number, o1: number) =>
    rims === 'x' ? box(a0, a1, o0, o1, ...z) : box(o0, o1, a0, a1, ...z);
  for (const [j, o] of [over[0], over[1] - LUMBER_T].entries())
    add(
      `DECK-RIM-${(rims === 'x' ? 'FB' : 'LR')[j]}`,
      'Deck rim',
      'deck',
      'PT-2x4',
      cut(along[1] - along[0]),
      board(...along, o, o + LUMBER_T),
      'frame',
    );
  joists.forEach((a, i) =>
    add(
      `DECK-JOIST-${i + 1}`,
      'Deck joist',
      'deck',
      'PT-2x4',
      cut(over[1] - over[0] - 3),
      board(a, a + LUMBER_T, over[0] + LUMBER_T, over[1] - LUMBER_T),
      'frame',
    ),
  );
  // Joints that cross the joists need something under them between one joist and the next.
  const starts = sheets.map((s) => (rims === 'x' ? s[2] : s[0]));
  const seams = [...new Set(starts)].filter((o) => o > over[0]);
  const inner = joists.slice(1).map((a, i) => [joists[i]! + LUMBER_T, a] as const);
  seams.forEach((o) =>
    inner.forEach(([a0, a1], i) =>
      add(
        `DECK-BLOCK-${i + 1}`,
        'Deck block',
        'deck',
        'PT-2x4',
        cut(a1 - a0),
        board(a0, a1, o - LUMBER_T / 2, o + LUMBER_T / 2),
        'frame',
      ),
    ),
  );
  sheets.forEach(([x0, x1, y0, y1], i) =>
    add(
      sheets.length > 1 ? `DECK-PLY-${i + 1}` : 'DECK-PLY',
      'Deck plywood',
      'deck',
      'PLY-23/32',
      ITEM,
      box(x0, x1, y0, y1, top, top + DECK_PLY_T),
      'floor',
    ),
  );
}

export function vinyl(
  { add }: Kit,
  x: readonly [number, number],
  y: readonly [number, number],
  floor: number,
) {
  const shape = box(...x, ...y, floor, floor + 0.1);
  add('VINYL', 'Sheet vinyl', 'deck', 'VINYL', ITEM, shape, 'floor', { solid: false });
}
