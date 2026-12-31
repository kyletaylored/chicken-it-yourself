import { describe, expect, it } from 'vitest';
import { buildSteps, rafterNotch } from '../src/components/plan/steps';
import { layout, MODELS, type Design, type Part } from '../src/engine';
import { bounds } from '../src/engine/geometry';

const standard = MODELS.farmhouse.defaults;
const designs: [string, Design][] = [
  ['as it comes', standard],
  ['shingles and a bare floor', { ...standard, roof: 'shingle', floor: 'bare' }],
  ['no windows', { ...standard, windows: { ...standard.windows, count: 0 } }],
  ['shutters', { ...standard, windows: { type: 'shutter', size: '12x18', count: 2 } }],
  ...[48, 72, 96].map((length): [string, Design] => [
    `a ${length} in run`,
    { ...standard, run: { kind: 'attached', length } as Design['run'] },
  ]),
];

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

describe.each(designs)('Farmhouse build steps, %s', (_, design) => {
  const built = layout(design);
  const steps = buildSteps(built)!;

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
      for (const line of [...how, ...needs, check]) expect(line).not.toMatch(/undefined|NaN|\s{2}/);
  });
});

it('gives the rafter notch as worked out by hand', () => {
  // The ridge side of a rafter is 23-1/4 in from the outside of the wall. The slope is 3 in 4.
  const notch = rafterNotch(layout(standard).parts);
  expect(notch.from).toBeCloseTo((23.25 - 1.5) / 0.8);
  expect(notch.to).toBeCloseTo((23.25 + 19 / 32) / 0.8);
  expect(notch.level).toBeCloseTo(1.5 + 19 / 32);
  expect(notch.plumb).toBeCloseTo((1.5 + 19 / 32) * 0.75);
});
