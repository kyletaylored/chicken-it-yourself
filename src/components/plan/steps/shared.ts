import { formatInches, type Layout, type Part } from '../../../engine';
import { bounds, type Vec3 } from '../../../engine/geometry';

/** One stage of the build. Every part of the coop is added by exactly one of them. */
export interface Step {
  id: string;
  title: string;
  /** Parts built or fitted in this step. */
  adds: Part[];
  /** Parts built earlier that are lifted into place now. */
  places: Part[];
  /** What already stands there, less anything left out of the picture to see past it. */
  around: Part[];
  /** Direction to look from, in engine axes. */
  from: Vec3;
  /** Pieces built on the ground are drawn apart. */
  spread: boolean;
  /** Tools and hardware. */
  needs: string[];
  how: string[];
  check: string;
}

export interface Draft extends Pick<Step, 'id' | 'title' | 'needs' | 'how' | 'check'> {
  adds?: (part: Part) => boolean;
  places?: (part: Part) => boolean;
  from?: Vec3;
  /** Built on the ground, and drawn without the rest. */
  apart?: boolean;
  hides?: (part: Part) => boolean;
}

export const FRONT: Vec3 = [0.75, -1, 0.5];
export const BACK: Vec3 = [0.75, 1, 0.5];

export const isIn =
  (...assemblies: string[]) =>
  (part: Part) =>
    assemblies.includes(part.assembly);
export const SIDE_WALLS = isIn('wall-left', 'wall-right');
export const END_WALLS = isIn('wall-front', 'wall-back');
/** Roof boards that go on before the roofing. */
export const ROOF_BOARDS = new Set([
  'Fascia',
  'Rake board',
  'Top rake board',
  'Side rake board',
  'Roof sheathing',
]);

/** Latches, in every coop's steps. */
export const BOLTS = 'two barrel bolts with spring clips';
export const CLIPPED =
  'Every bolt outside has its spring clip on. Raccoons have been known to slide a plain bolt open.';
export const SHUTTERS =
  'Screw hardware cloth over each window opening. Put up the trim, then hang each shutter on two small hinges. Its bolt slides up into the trim, through a 1/2 in hole.';
export const SHUTTER_NEEDS = ['two small hinges, a barrel bolt and a spring clip for each shutter'];
/** The second of two doors that close on each other. */
export const insideBolts = (below: string) =>
  `Screw the other two bolts inside the right door, one at the top and one at the bottom. Drill a 1/2 in hole for each, into the header and ${below}.`;

export const list = (items: readonly string[]) =>
  items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;

/** Where matching boards start, measured along an axis from the front or left of the framing. */
export function marks(parts: readonly Part[], axis: 0 | 1, name: string, assembly: string): string {
  const starts = parts
    .filter((p) => p.name === name && p.assembly === assembly)
    .map((p) => bounds(p.shape).min[axis]!);
  return `${list([...new Set(starts)].sort((a, b) => a - b).map((n) => formatInches(n).replace(' in', '')))} in`;
}

export interface Notch {
  /** Down the lower edge, from the top end of the rafter to where the notch starts and ends. */
  from: number;
  to: number;
  /** Its two cuts: the one that sits on the wall, then the one outside it. */
  level: number;
  plumb: number;
}

/** The rafters that sit on a wall. */
const NOTCHED = ({ name }: Part) => name === 'Rafter' || name === 'Side rafter';

/** Rafters by pattern. A saltbox roof has a short one in front and a long one behind. */
export function rafterKinds(parts: readonly Part[]): Part[][] {
  const seen = new Map<number, Part[]>();
  for (const part of parts.filter(NOTCHED)) {
    const { min, max } = bounds(part.shape);
    const tall = Math.round((max[2] - min[2]) * 100);
    seen.set(tall, [...(seen.get(tall) ?? []), part]);
  }
  return [...seen.values()];
}

/** Outline of a rafter from the top of its lower edge, with that edge flat and facing down. */
export function flatRafter(parts: readonly Part[]) {
  const { profile } = parts.find(NOTCHED)!.shape;
  const count = (profile.length - 4) / 3;
  // A steep one starts with its plumb cut against the ridge.
  const plumbTop = profile[0]![0] === profile[1]![0];
  const outline = plumbTop ? [...profile.slice(1), profile[0]!] : profile;
  const [top, low] = [outline[0]!, outline[3 * count + 1]!];
  const run = Math.hypot(low[0] - top[0], low[1] - top[1]);
  const [cos, sin] = [(low[0] - top[0]) / run, (low[1] - top[1]) / run];
  const turned = outline.map(([x, z]) => {
    const [a, b] = [x - top[0], z - top[1]];
    return [a * cos + b * sin, b * cos - a * sin] as const;
  });
  const up = Math.sign(turned.at(-1)![1]);
  const flat = turned.map(([a, b]) => [a, b * up] as const);
  const apart = (i: number, j: number) =>
    Math.hypot(outline[i]![0] - outline[j]![0], outline[i]![1] - outline[j]![1]);
  const notches = Array.from({ length: count }, (_, i): Notch => {
    const at = 3 * i + 1;
    return {
      from: apart(0, at),
      to: apart(0, at + 2),
      level: apart(at, at + 1),
      plumb: apart(at + 1, at + 2),
    };
  });
  return { flat, notches };
}

/** Writes one coop's steps from its parts, so every size in them follows the design. */
export type Steps = (layout: Layout) => Draft[];

/** Fitting the bought door, in the "inside" step. */
export const DOOR_NEEDS = 'the automatic chicken door, its screws and batteries';
export const chickenDoor = (wall: string) => [
  `Screw the automatic chicken door to the outside of the ${wall}, square over its opening, with the motor at the top. If the maker's paper asks for a different opening, follow the paper.`,
  'Put its batteries in and set it to open and close by light or by time.',
];
export const DOOR_BEDDING = 'Add 2 to 3 in of bedding, but keep it away from the chicken door.';
export const DIG =
  'Call 811 a few days before you dig or put in anchors. They mark buried lines for free.';
export const TIGHTEN =
  'Tighten the straps on the ground anchors. Check them again after the first big wind.';
/** Said where a floor's plywood has a joint across the joists. */
export const seamLine = (parts: readonly Part[]) =>
  parts.some((p) => p.name === 'Deck block')
    ? ['Screw a block between the joists all along where the plywood joint goes.']
    : [];

/** Changes lines of a step, and fails loudly if one is no longer there. */
export function change(
  draft: Draft,
  changes: readonly (readonly [string, string | readonly string[]])[],
): Draft {
  const how = [...draft.how];
  for (const [starts, to] of changes) {
    const at = how.findIndex((line) => line.startsWith(starts));
    if (at < 0) throw new Error(`No line of "${draft.title}" starts with "${starts}"`);
    how.splice(at, 1, ...(typeof to === 'string' ? [to] : to));
  }
  return { ...draft, how };
}
