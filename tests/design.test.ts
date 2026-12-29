import { describe, expect, it } from 'vitest';
import { fromParams, MODELS, takeoff, toParams, type Design } from '../src/engine';
import { COLORS, RUN_LENGTHS } from '../src/engine/design';
import { hardwareCloth } from '../src/engine/takeoff/items';
import { allCottages, cottage, SEED_PRICES } from './helpers';

describe('page address', () => {
  it('survives a round trip for every design', () => {
    const runs: Design['run'][] = [
      { kind: 'none' },
      ...RUN_LENGTHS.flatMap((length) => [
        { kind: 'attached' as const, length },
        { kind: 'detached' as const, length },
      ]),
    ];
    const designs = [
      ...allCottages(),
      ...Object.values(MODELS).flatMap(({ defaults }) => [
        ...runs.map((run) => ({ ...defaults, run })),
        ...COLORS.map((color) => ({ ...defaults, color })),
      ]),
    ];
    for (const design of designs) {
      const text = toParams(design).toString();
      expect(fromParams(new URLSearchParams(text)), text).toEqual({ design, replaced: [] });
    }
  });

  it('matches the documented format', () => {
    expect(toParams(cottage({ run: { kind: 'attached', length: 96 } })).toString()).toBe(
      'v=1&m=cottage&r=metal&f=vinyl&w=slider-18x23-2&n=1&run=attached-96&c=barn-red',
    );
  });

  it('uses defaults for anything missing', () => {
    expect(fromParams(new URLSearchParams('m=homestead'))).toEqual({
      design: MODELS.homestead.defaults,
      replaced: [],
    });
  });

  it.each([
    ['m=mansion', 'm'],
    ['v=2&r=pvc', 'v'],
    ['r=thatch', 'r'],
    ['w=slider-18x23-9', 'w'],
    ['w=slider-18x23-1e0', 'w'],
    ['w=slider-18x23', 'w'],
    ['w=slider-18x23-1-1', 'w'],
    ['n=0', 'n'],
    ['n=-1', 'n'],
    ['n=3', 'n'],
    ['run=attached-97', 'run'],
    ['run=none-96', 'run'],
    ['c=<script>', 'c'],
  ])('replaces the unusable value in %s', (text, key) => {
    expect(fromParams(new URLSearchParams(text))).toEqual({
      design: MODELS.cottage.defaults,
      replaced: [key],
    });
  });

  it('keeps the good values next to a bad one', () => {
    const { design, replaced } = fromParams(new URLSearchParams('r=thatch&f=bare'));
    expect(design).toEqual(cottage({ floor: 'bare' }));
    expect(replaced).toEqual(['r']);
  });
});

describe('flock and messages', () => {
  const run = (changes: Partial<Design> = {}, birds?: number) =>
    takeoff(cottage(changes), { prices: SEED_PRICES, ...(birds ? { birds } : {}) });
  const codes = (t: ReturnType<typeof run>) => t.messages.map((m) => m.code);

  it('sizes the Cottage at 6 roomy, 8 maximum', () =>
    expect(run().flock).toEqual({ roomy: 6, max: 8 }));

  it('flags a flock that is tight or too big', () => {
    expect(codes(run({}, 6))).not.toContain('flock-tight');
    expect(codes(run({}, 7))).toContain('flock-tight');
    expect(run({}, 9).messages[0]).toEqual({ level: 'error', code: 'flock-over-max' });
  });

  it('warns about PVC over an enclosed coop', () => {
    expect(codes(run({ roof: 'pvc' }))).toContain('pvc-enclosed');
    expect(codes(run())).toEqual(['outdoor-space', 'check-local-rules']);
  });
});

describe('hardware cloth rolls', () => {
  const rolls = (feet: number) =>
    Object.fromEntries([...hardwareCloth(feet, SEED_PRICES)].filter(([, n]) => n > 0));
  it.each([
    [0, {}],
    [5, { 'HC-24x10': 1 }],
    [5.1, { 'HC-48x25': 1 }],
    [43.9, { 'HC-48x50': 1 }],
    [70, { 'HC-48x50': 1, 'HC-48x25': 1 }],
    [77.9, { 'HC-48x100': 1 }],
    [116.7, { 'HC-48x100': 1, 'HC-48x25': 1 }],
    [250, { 'HC-48x100': 2, 'HC-48x50': 1 }],
  ])('%f ft', (feet, expected) => expect(rolls(feet)).toEqual(expected));
});
