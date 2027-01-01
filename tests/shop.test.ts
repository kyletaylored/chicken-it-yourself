import { describe, expect, it } from 'vitest';
import { buildSteps } from '../src/components/plan/steps';
import { loadingList, tagsFor, whereFor } from '../src/components/shop/packet';
import { takeoff } from '../src/engine';
import { allRuns, coop, label } from './helpers';

const DESIGNS = allRuns().map((d) => [label(d), d] as const);

describe.each(DESIGNS)('shop packet for %s', (_, design) => {
  const plan = takeoff(design);
  const steps = buildSteps(plan.layout);
  const loads = loadingList(steps, plan.layout);

  it('loads what is needed last first, with a sensible size for everything', () => {
    const order = loads.map((l) => l.step);
    expect(order).toEqual([...order].sort((a, b) => b - a));
    expect(new Set(loads.map((l) => `${l.name} ${l.step}`)).size).toBe(loads.length);
    for (const { detail } of loads) {
      expect(detail).not.toMatch(/NaN|Infinity|up to 0 in/);
      // Nothing is longer than the longest thing in the shop.
      for (const size of detail.match(/\d+(?=(-\d+\/\d+)? in)/g) ?? [])
        expect(Number(size)).toBeLessThanOrEqual(120);
    }
    expect(steps.map(whereFor)).toContain('Site');
  });

  it('has a tag for every piece that is cut, once', () => {
    const ids = tagsFor(plan).map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    const cut = plan.layout.parts.filter(({ source }) => source.kind === 'cut');
    expect(ids).toEqual(expect.arrayContaining(cut.map((p) => p.id)));
  });
});

it('lists the walls and door of a Farmhouse by their real size', () => {
  const plan = takeoff(coop('farmhouse'));
  const named = Object.fromEntries(
    loadingList(buildSteps(plan.layout), plan.layout).map((l) => [l.name, l.detail]),
  );
  expect(named).toMatchObject({ 'Left wall': expect.stringContaining('72 in') });
  expect(Object.keys(named)).toEqual(
    expect.arrayContaining(['Front wall', 'Back wall', 'Right wall', 'Door']),
  );
});
