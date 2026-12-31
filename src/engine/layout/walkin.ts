import { D2X3, D2X4, LUMBER_T, SIDING_T, OUT } from '../constants';
import { rect } from '../geometry';
import { swings, wallSheet, type Kit, type Wall } from './kit';
import { DOOR } from './openings';
import { BARN_DOOR, barnFace, framer, type Span } from './peaked';

interface WalkIn {
  /** Edges of the doorway, which starts at the floor. */
  opening: Span;
  floor: number;
  /** Height of the doorway. */
  head: number;
  /** Where the casing on the wall starts. */
  skirt: number;
  /** An X on the lower half. The siding keeps the door square with or without it. */
  x: boolean;
}

/** Siding on a 2x3 frame that fits the doorway with 1/4 in to spare, faced with 1x4s. */
export function walkInDoor(kit: Kit, w: Wall, { opening, floor, head, skirt, x }: WalkIn) {
  const [u0, u1] = [opening[0] - DOOR.lap, opening[1] + DOOR.lap];
  const [z0, z1] = [floor - DOOR.lap, floor + head + DOOR.lap];
  const middle = z0 + 30;
  const leaf = rect(u0, u1, z0, z1);
  w.holes.push(leaf);
  kit.add(
    'WALK-IN-LEAF',
    'Walk-in door',
    'doors',
    'T111-19/32',
    { kind: 'cut-out', from: kit.id(w.sheetAt((u0 + u1) / 2)) },
    wallSheet(w, [0, SIDING_T], leaf),
    'siding',
  );
  const wood = framer(kit, { ...w, assembly: 'doors' });
  const gap = 0.25;
  const [a, b] = [opening[0] + gap, opening[1] - gap];
  const [low, high] = [floor + gap, floor + head - gap];
  const flat = [-LUMBER_T, 0] as const;
  for (const [i, u] of [a, b - D2X3].entries())
    wood(`WALK-IN-STILE-${i + 1}`, 'Door stile', [u, u + D2X3], [low, high], flat, 'SPF-2x3');
  const across: Span = [a + D2X3, b - D2X3];
  for (const [i, z] of [low, middle + (D2X4 - D2X3) / 2, high - D2X3].entries())
    wood(`WALK-IN-RAIL-${i + 1}`, 'Door rail', across, [z, z + D2X3], flat, 'SPF-2x3');
  barnFace(kit, w, {
    u: [u0, u1],
    z: [z0, z1],
    skirt,
    x,
    ...(x ? { middle } : {}),
    hinges: [z0, middle, z1 - D2X4].map((z) => z + D2X4 / 2),
    latches: [z0 + 24, z0 + 42],
  });
  swings(kit, w, { id: 'door', name: 'Door', parts: BARN_DOOR }, u0, 1, OUT);
}
