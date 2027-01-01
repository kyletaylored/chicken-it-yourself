import { MODELS, type Design } from '../../engine';
import { allowsRun, type ModelInfo } from '../../engine/catalog/models';

/**
 * What someone chose on purpose. It is kept apart from the design, so a choice that one coop
 * can't have comes back when they pick a coop that can.
 */
export interface Wishes extends Partial<Omit<Design, 'v' | 'model' | 'windows'>> {
  windows?: Partial<Design['windows']>;
}

export type Change = Partial<Design>;

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Adds what a change says to the wishes. Windows are kept field by field. */
export function wish(wishes: Wishes, design: Design, change: Change): Wishes {
  const { v: _, model: __, windows, ...rest } = change;
  const next: Wishes = { ...wishes, ...rest };
  if (windows) {
    const changed = Object.entries(windows).filter(
      ([key, value]) => value !== design.windows[key as keyof Design['windows']],
    );
    next.windows = { ...wishes.windows, ...Object.fromEntries(changed) };
  }
  return next;
}

/** For a design opened from a link: whatever differs from how that coop comes. */
export function wishesIn(design: Design): Wishes {
  const { defaults } = MODELS[design.model];
  const changed = (Object.keys(design) as (keyof Design)[]).filter(
    (key) => !same(design[key], defaults[key]),
  );
  return wish({}, defaults, Object.fromEntries(changed.map((key) => [key, design[key]])));
}

/** Another coop as it comes, with every wish it can grant. */
export function switchTo(to: ModelInfo, wishes: Wishes): Design {
  const { defaults } = to;
  const { roof, roofShape, windows = {}, nestBanks, run, extras = defaults.extras } = wishes;
  return {
    ...defaults,
    roof: roof && to.roofs.includes(roof) ? roof : defaults.roof,
    roofShape: roofShape && to.roofShapes.includes(roofShape) ? roofShape : defaults.roofShape,
    floor: wishes.floor ?? defaults.floor,
    color: wishes.color ?? defaults.color,
    windows: {
      type: windows.type ?? defaults.windows.type,
      size:
        windows.size && to.windowSizes.includes(windows.size)
          ? windows.size
          : defaults.windows.size,
      count: Math.min(windows.count ?? defaults.windows.count, to.maxWindows),
    },
    nestBanks: Math.min(nestBanks ?? defaults.nestBanks, to.maxNestBanks),
    extras: extras.filter((extra) => to.extras?.includes(extra)),
    run: nearestRun(run ?? defaults.run, to),
  };
}

/** The same run if the other coop can have it, or else its own kind of run. */
function nearestRun(run: Design['run'], to: ModelInfo): Design['run'] {
  if (allowsRun(to, run)) return run;
  if (!to.addOnRun) return { kind: 'none' };
  return { kind: 'attached', length: to.addOnRun.suggested };
}

/** Wishes that the coop can't grant, in words that follow "can't have". */
export function notPossible({ model }: Design, wishes: Wishes): string[] {
  const to = MODELS[model];
  const { roof, roofShape, windows = {}, run, extras = [] } = wishes;
  return [
    roof === 'shingle' && !to.roofs.includes(roof) && 'shingles',
    roofShape && !to.roofShapes.includes(roofShape) && `a ${NAMES[roofShape]} roof`,
    run && run.kind !== 'none' && !to.addOnRun && !to.builtInRun && 'a run yet',
    (windows.count ?? 0) > to.maxWindows &&
      (to.maxWindows ? `more than ${to.maxWindows} windows` : 'extra windows'),
    windows.size &&
      to.maxWindows > 0 &&
      !to.windowSizes.includes(windows.size) &&
      'that window size',
    extras.includes('long-window') &&
      !to.longWindow &&
      !to.extras?.includes('long-window') &&
      'the long window',
    extras.includes('vent') && !to.vent && !to.extras?.includes('vent') && 'the gable vent',
  ].filter((text): text is string => Boolean(text));
}
const NAMES = { slant: 'slanted', gable: 'gable' };

/** "a", "a or b", "a, b or c" */
export const orList = (items: readonly string[]) =>
  items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} or ${items.at(-1)}`;
