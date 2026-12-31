import { describe, expect, it } from 'vitest';
import {
  doorsFacing,
  linesAround,
  measure,
  nestSpan,
  rowsAlong,
} from '../src/components/dimensions';
import { footprint, shortSize } from '../src/components/text';
import { formatFeet, layout, takeoff } from '../src/engine';
import { MODEL_IDS } from '../src/engine/design';
import { allRuns, coop, cottage } from './helpers';

const length = ([a, b]: readonly [number, number]) => b - a;
const lengths = (rows: (readonly [number, number])[][]) => rows.map((row) => row.map(length));

it.each([
  ['farmhouse', '4x6 ft', '4 ft by 6 ft'],
  ['garden', '6 ft 8 in by 8 ft', '6 ft 8 in by 8 ft'],
  ['modern', '6x8 ft', '6 ft by 8 ft'],
  ['aframe', '5x6 ft', '5 ft by 6 ft'],
] as const)('writes the footprint of %s', (model, short, long) => {
  expect(shortSize(model)).toBe(short);
  expect(footprint(model)).toBe(long);
});

describe('sizes on drawings', () => {
  it.each([
    [96, "8'"],
    [0.5, '1/2"'],
    [32.625, `2' 8-5/8"`],
    [60.5, `5' 0-1/2"`],
    [95.97, "8'"],
    [97, `8' 1"`],
  ])('writes %s in as %s', (inches, text) => expect(formatFeet(inches)).toBe(text));

  it.each([
    ['farmhouse', [[48]], [[72]]],
    ['garden', [[80]], [[96]]],
    ['modern', [[72]], [[96]]],
    ['aframe', [[72]], [[60]]],
    ['bantam', [[48, 48], [97.34375]], [[48]]],
    ['cottage', [[96]], [[48]]],
    ['breezeway', [[144]], [[96]]],
    ['homestead', [[96]], [[96]]],
  ] as const)('match the footprint of %s', (model, across, deep) => {
    const m = measure(layout(coop(model)));
    expect(lengths(rowsAlong(m, 0))).toEqual(across);
    expect(lengths(rowsAlong(m, 1))).toEqual(deep);
  });

  it('agree with the overall height, for every model and run', () => {
    for (const design of [...MODEL_IDS.map((id) => coop(id)), ...allRuns()]) {
      const built = layout(design);
      const m = measure(built);
      expect(m.top).toBeCloseTo(takeoff(design).overallHeightIn, 3);
      expect(Boolean(m.run)).toBe(design.model === 'bantam' || design.run.kind !== 'none');
      for (const { from, to } of linesAround(m)) {
        const apart = from.filter((v, i) => v !== to[i]);
        expect(apart).toHaveLength(1);
      }
    }
  });

  it('cover doors and nest boxes on the sides they are on', () => {
    const built = layout(cottage());
    expect(doorsFacing(built, 'front').map((d) => d.max[0] - d.min[0])).toEqual([45]);
    for (const side of ['back', 'left', 'right'] as const)
      expect(doorsFacing(built, side)).toEqual([]);
    const m = measure(built);
    expect(length(nestSpan(built, m, 0)!)).toBeCloseTo(15.1, 1);
    expect(nestSpan(built, m, 1)).toBeUndefined();

    const gable = layout(coop('homestead', { roofShape: 'gable' }));
    expect(doorsFacing(gable, 'front')).toHaveLength(1);
    expect(nestSpan(gable, measure(gable), 0)![1]).toBe(0);
  });
});
