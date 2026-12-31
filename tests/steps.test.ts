import { describe, expect, it } from 'vitest';
import { buildSteps, flatRafter } from '../src/components/plan/steps';
import { layout, MODELS, type Design, type Part } from '../src/engine';
import { MODEL_IDS, type ModelId } from '../src/engine/design';
import { bounds } from '../src/engine/geometry';
import { allDesigns, allRuns, label } from './helpers';

/** Options that change what gets built: the roof, floor, windows and run. */
const designs = (model: ModelId): [string, Design][] => {
  const key = ({ roof, roofShape, floor, windows, nestBanks, run }: Design) =>
    JSON.stringify([roof, roofShape, floor, windows.count, windows.type, nestBanks, run]);
  const all = [MODELS[model].defaults, ...allDesigns(model), ...allRuns()];
  const mine = all.filter((d) => d.model === model);
  return [...new Map(mine.map((d) => [key(d), d])).values()].map((d) => [label(d), d]);
};

/** Closer than this, two parts are fastened together. */
const REACH = 0.2;
const touching = (a: Part, b: Part) => {
  const [p, q] = [bounds(a.shape), bounds(b.shape)];
  return [0, 1, 2].every((i) => p.min[i]! <= q.max[i]! + REACH && q.min[i]! <= p.max[i]! + REACH);
};
/** Parts that nothing connects to the ground. */
function floating(parts: readonly Part[]): string[] {
  const held = parts.filter((p) => p.material === 'PAVER');
  let loose = parts.filter((p) => p.material !== 'PAVER');
  for (const part of held) {
    const next = loose.filter((p) => touching(p, part) || p.unit === part.id);
    held.push(...next);
    loose = loose.filter((p) => !next.includes(p));
  }
  return loose.map((p) => p.id);
}

describe.each(MODEL_IDS)('%s build steps', (model) => {
  describe.each(designs(model))('%s', (_, design) => {
    const built = layout(design);
    const steps = buildSteps(built);

    it('use every part once', () => {
      const used = steps.flatMap((s) => s.adds.map((p) => p.id)).sort();
      expect(used).toEqual(built.parts.map((p) => p.id).sort());
    });

    it('stand up what was built on the ground, once', () => {
      const made = steps.filter((s) => s.spread).flatMap((s) => s.adds.map((p) => p.id));
      expect(steps.flatMap((s) => s.places.map((p) => p.id)).sort()).toEqual(made.sort());
    });

    it('never leave a part with nothing to hold it', () => {
      const standing: Part[] = [];
      for (const step of steps) {
        if (step.spread) continue;
        standing.push(...step.adds, ...step.places);
        expect(floating(standing), step.title).toEqual([]);
      }
    });

    it('have no missing measurements', () => {
      for (const { how, check, needs } of steps)
        for (const line of [...how, ...needs, check])
          expect(line).not.toMatch(/undefined|NaN|\s{2}| in in /);
    });
  });
});

it('gives the rafter notch as worked out by hand', () => {
  // The ridge side of a rafter is 23-1/4 in from the outside of the wall. The slope is 3 in 4.
  const notch = flatRafter(layout(MODELS.farmhouse.defaults).parts).notches[0]!;
  expect(notch.from).toBeCloseTo((23.25 - 1.5) / 0.8);
  expect(notch.to).toBeCloseTo((23.25 + 19 / 32) / 0.8);
  expect(notch.level).toBeCloseTo(1.5 + 19 / 32);
  expect(notch.plumb).toBeCloseTo((1.5 + 19 / 32) * 0.75);
});
