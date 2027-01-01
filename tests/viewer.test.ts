import type { BufferAttribute } from 'three';
import { describe, expect, it } from 'vitest';
import {
  explodeOffset,
  framing,
  HEN,
  henSpots,
  isVisible,
  sectionOf,
  sectionsIn,
} from '../src/components/viewer/arrange';
import { solidGeometry } from '../src/components/viewer/solids';
import { formatInches, layout, MODELS, partGroups, takeoff } from '../src/engine';
import { MODEL_IDS } from '../src/engine/design';
import { bounds, polygonArea } from '../src/engine/geometry';
import { allRuns, coop, saltbox, SEED_PRICES } from './helpers';

const full = [
  saltbox({ windows: { type: 'slider', size: '18x23', count: 4 } }),
  saltbox({ roof: 'shingle', windows: { type: 'shutter', size: '12x18', count: 4 } }),
  saltbox({ roof: 'shingle' }),
  coop('farmhouse', { run: { kind: 'attached', length: 96 } }),
  coop('garden'),
  coop('modern'),
  coop('aframe'),
  coop('garden', { run: { kind: 'attached', length: 192 } }),
  coop('loft'),
  coop('breezeway', { nestBanks: 2 }),
  coop('homestead', { nestBanks: 4, run: { kind: 'attached', length: 144 } }),
].map((d) => layout(d).parts);

/** Volume from the triangles. Negative if they face inward, which would render inside out. */
function volume(position: BufferAttribute): number {
  let sum = 0;
  for (let i = 0; i < position.count; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => [
      position.getX(i + k),
      position.getY(i + k),
      position.getZ(i + k),
    ]) as [number[], number[], number[]];
    sum +=
      a[0]! * (b[1]! * c[2]! - b[2]! * c[1]!) -
      a[1]! * (b[0]! * c[2]! - b[2]! * c[0]!) +
      a[2]! * (b[0]! * c[1]! - b[1]! * c[0]!);
  }
  return sum / 6;
}

describe('3D shapes', () => {
  it('match the engine in position, size and volume', () => {
    for (const { id, shape } of full.flat()) {
      const geometry = solidGeometry(shape);
      geometry.computeBoundingBox();
      const box = geometry.boundingBox!;
      const expected = bounds(shape);
      box.min.toArray().forEach((v, i) => expect(v, id).toBeCloseTo(expected.min[i]!, 3));
      box.max.toArray().forEach((v, i) => expect(v, id).toBeCloseTo(expected.max[i]!, 3));
      const area =
        polygonArea(shape.profile) -
        (shape.holes ?? []).reduce((sum, hole) => sum + polygonArea(hole), 0);
      const solid = area * (shape.to - shape.from);
      const drawn = volume(geometry.getAttribute('position') as BufferAttribute);
      expect(drawn / solid, id).toBeCloseTo(1, 3);
    }
  });
});

describe('views', () => {
  const [parts] = full as [(typeof full)[number], ...typeof full];
  it('Inside removes the front wall and the roof, and keeps the rest', () => {
    const seen = parts.filter((p) => isVisible(p, new Set(), 'inside'));
    const names = new Set(seen.map((p) => p.name));
    for (const gone of ['Front stud', 'Front siding', 'Access door', 'Rafter', 'Roof panel'])
      expect(
        [...names].some((n) => n.startsWith(gone)),
        gone,
      ).toBe(false);
    for (const kept of [
      'Back stud',
      'Roost',
      'Nest box end',
      'End siding',
      'Automatic chicken door',
    ])
      expect(names, kept).toContain(kept);
  });

  it('hides a whole layer', () => {
    const seen = parts.filter((p) => isVisible(p, new Set(['siding']), 'corner'));
    expect(seen.some((p) => p.layer === 'siding')).toBe(false);
    expect(seen.length).toBeGreaterThan(0);
  });

  it('Inside opens up every coop and run', () => {
    for (const d of [
      coop('homestead', { run: { kind: 'attached', length: 96 } }),
      coop('farmhouse', { run: { kind: 'attached', length: 96 } }),
      coop('garden', { run: { kind: 'attached', length: 144 } }),
      coop('loft'),
    ]) {
      const hidden = layout(d).parts.filter((p) => !isVisible(p, new Set(), 'inside'));
      const names = new Set(hidden.map((p) => p.name));
      expect(names).toContain('Gate stile');
      expect([...names].some((n) => /^(Front|Door) stud$/.test(n))).toBe(true);
      expect(names).not.toContain('Side siding');
    }
  });

  it('puts every part in one of the large parts that can be hidden', () => {
    for (const model of MODEL_IDS) {
      const { parts } = layout(coop(model));
      const sections = sectionsIn(model, parts);
      for (const p of parts) expect(sections, `${model} ${p.id}`).toContain(sectionOf(model, p));
      for (const door of parts.filter((p) => p.name === 'Access door'))
        expect(sectionOf(model, door)).toBe(model === 'breezeway' ? 'partition' : 'front');
    }
  });

  it('pulls apart without sinking anything below the pavers', () => {
    for (const model of MODEL_IDS) {
      const { parts } = layout(coop(model));
      for (const p of parts) {
        const low = bounds(p.shape).min[2] + explodeOffset(model, p.assembly, 1)[2];
        expect(low).toBeGreaterThanOrEqual(-2);
      }
      expect(framing(model, parts, 1).radius).toBeGreaterThan(framing(model, parts, 0).radius);
    }
  });
});

describe('parts list', () => {
  it('covers every part once', () => {
    for (const parts of full) {
      const ids = partGroups(parts).flatMap((g) => g.partIds);
      expect(ids.sort()).toEqual(parts.map((p) => p.id).sort());
    }
  });

  it('agrees with the cut list', () => {
    const { cuts, layout: built } = takeoff(saltbox(), { prices: SEED_PRICES });
    const groups = partGroups(built.parts);
    for (const cut of cuts.filter((c) => c.name !== 'Nest box end pair')) {
      const group = groups.find((g) => g.name === cut.name && g.length === cut.length);
      expect(group?.partIds.length, cut.name).toBe(cut.qty);
    }
  });
});

it.each([
  [96, '96 in'],
  [49.5, '49-1/2 in'],
  [38.375, '38-3/8 in'],
  [48.578, '48-9/16 in'],
  [0.75, '3/4 in'],
])('writes %f as %s', (length, text) => expect(formatInches(length)).toBe(text));

it('keeps the hens clear of every coop, ramp and run', () => {
  const designs = [...Object.values(MODELS).map((m) => m.defaults), ...allRuns()];
  for (const d of designs) {
    const built = layout(d);
    const hens = henSpots(built);
    expect(hens.length, d.model).toBeGreaterThan(built.facts.runInside ? 0 : 2);
    for (const { color, position } of hens) {
      const [x, y] = position;
      const hit = built.parts.filter((p) => {
        const { min, max } = bounds(p.shape);
        const near = x > min[0] - 7 && x < max[0] + 7 && y > min[1] - 7 && y < max[1] + 7;
        return near && min[2] < HEN.height && max[2] > 0.5;
      });
      expect(
        hit.map((p) => p.id),
        `${d.model} ${color}`,
      ).toEqual([]);
    }
  }
});
