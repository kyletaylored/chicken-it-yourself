import { formatInches, partGroups, type Layout, type Part, type Takeoff } from '../../engine';
import { bounds } from '../../engine/geometry';
import type { Step } from '../plan/steps';
import { plural } from '../text';
import { sectionName, sectionOf } from '../viewer/arrange';

/** One line of the trailer's loading list. */
export interface Load {
  name: string;
  /** Size of a finished panel, or what is in a bundle. */
  detail: string;
  /** Number of the step that needs it. */
  step: number;
}

/** A ridge cap is drawn whole, but comes in 10 ft lengths that lap. */
const LONGEST_STOCK = 120;

const sizeOf = (parts: readonly Part[]) => {
  const boxes = parts.map((p) => bounds(p.shape));
  const sides = ([0, 1, 2] as const).map(
    (k) => Math.max(...boxes.map((b) => b.max[k])) - Math.min(...boxes.map((b) => b.min[k])),
  );
  // The thinnest side is the panel's depth.
  const [, short, long] = sides.sort((a, b) => a - b);
  return `${formatInches(short!)} x ${formatInches(long!)}`;
};

/** Bought things and bulk goods that have lines of their own. */
const isLoose = ({ material, source }: Part) =>
  source.kind === 'cut' || source.kind === 'blank' || /^(PLY|CDX|METAL)/.test(material);

/**
 * Walls and doors built in the shop, and the loose pieces for each step, in the order to load
 * them: what is needed last goes in first.
 */
export function loadingList(steps: readonly Step[], { design }: Layout): Load[] {
  const loads = steps.flatMap(({ adds, places, spread, title }, i): Load[] => {
    if (spread) return [];
    const panels = new Map<string, Part[]>();
    for (const part of places) {
      const name = part.assembly === 'doors' ? 'Door' : sectionName(sectionOf(design.model, part));
      panels.set(name, [...(panels.get(name) ?? []), part]);
    }
    const loose = partGroups(adds.filter(isLoose));
    const longest = Math.min(
      LONGEST_STOCK,
      Math.max(0, ...loose.map((g) => g.length ?? Math.max(...(g.size ?? [0])))),
    );
    const count = loose.reduce((n, g) => n + g.qty, 0);
    return [
      ...[...panels].map(([name, parts]) => ({ name, detail: sizeOf(parts), step: i + 1 })),
      ...(count
        ? [
            {
              name: `Pieces for “${title}”`,
              detail: `${plural(count, 'piece')}, up to ${formatInches(longest)} long`,
              step: i + 1,
            },
          ]
        : []),
    ];
  });
  return loads.reverse();
}

/** Steps that can be finished, or mostly finished, before the trip. */
const AHEAD = new Set(['cut', 'hatch', 'porch', 'partition']);
const PARTLY = new Set(['base', 'floor', 'nests', 'door', 'trim', 'run', 'gate', 'inside']);
export const whereFor = ({ id, spread }: Step): 'Shop' | 'Shop, then site' | 'Site' =>
  spread || AHEAD.has(id) ? 'Shop' : PARTLY.has(id) ? 'Shop, then site' : 'Site';

export interface Tag {
  label: string;
  id: string;
  name: string;
}

/** A tag for every piece that is cut, in cutting order. */
export const tagsFor = ({ cuts, pieces }: Takeoff): Tag[] =>
  [...cuts, ...pieces].flatMap(({ label, name, partIds }) =>
    partIds.map((id) => ({ label, id, name })),
  );
