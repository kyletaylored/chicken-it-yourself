import { describe, expect, it } from 'vitest';
import { messageText } from '../src/components/text';
import { fromParams, MODELS, takeoff, toParams, type Design } from '../src/engine';
import { COLORS, MODEL_IDS } from '../src/engine/design';
import { hardwareCloth } from '../src/engine/takeoff/items';
import { allDesigns, allRuns, coop, saltbox, SEED_PRICES } from './helpers';
import { notPossible, switchTo, wishesIn } from '../src/components/configurator/choices';

const OWN = { siding: '#5b7389', trim: '#fbf7ef', doors: '#dfbd8b' };

describe('page address', () => {
  it('survives a round trip for every design', () => {
    const designs = [
      ...MODEL_IDS.flatMap(allDesigns),
      ...allRuns(),
      ...Object.values(MODELS).flatMap(({ defaults }) =>
        [...COLORS, OWN].map((color) => ({ ...defaults, color })),
      ),
    ];
    for (const design of designs) {
      const text = toParams(design).toString();
      expect(fromParams(new URLSearchParams(text)), text).toEqual({ design, replaced: [] });
    }
  });

  it('matches the documented format', () => {
    expect(toParams(saltbox({ run: { kind: 'attached', length: 96 } })).toString()).toBe(
      'v=1&m=saltbox&r=metal&s=gable&f=vinyl&w=slider-18x23-3&n=1&run=attached-96&c=harbor',
    );
  });

  it('writes chosen colors as siding, trim and doors', () => {
    expect(toParams(saltbox({ color: OWN })).get('c')).toBe('5b7389-fbf7ef-dfbd8b');
  });

  it('uses defaults for anything missing', () => {
    expect(fromParams(new URLSearchParams('m=homestead'))).toEqual({
      design: MODELS.homestead.defaults,
      replaced: [],
    });
  });

  it.each([
    ['m=mansion', 'm'],
    ['v=2&r=shingle', 'v'],
    ['r=pvc', 'r'],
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
    ['c=5b7389-fbf7ef', 'c'],
    ['c=5b7389-fbf7ef-dfbd8g', 'c'],
  ])('replaces the unusable value in %s', (text, key) => {
    expect(fromParams(new URLSearchParams(text))).toEqual({
      design: MODELS.saltbox.defaults,
      replaced: [key],
    });
  });

  it('drops an add-on run from a coop that has its own', () => {
    expect(fromParams(new URLSearchParams('m=loft&run=attached-96'))).toEqual({
      design: MODELS.loft.defaults,
      replaced: ['run'],
    });
  });

  it.each([
    ['cottage', 'saltbox'],
    ['bantam', 'loft'],
    ['breezeway', 'porch'],
  ] as const)('opens a link to the old %s as a %s, and says so', (old, model) => {
    const link = new URLSearchParams(`v=1&m=${old}&r=shingle&s=slant&f=bare&n=1&run=none&c=sage`);
    expect(fromParams(link)).toEqual({
      design: coop(model, { roof: 'shingle', floor: 'bare', color: 'sage' }),
      replaced: ['m', 's'],
    });
  });

  it('keeps the good values next to a bad one', () => {
    const { design, replaced } = fromParams(new URLSearchParams('r=thatch&f=bare'));
    expect(design).toEqual(saltbox({ floor: 'bare' }));
    expect(replaced).toEqual(['r']);
  });
});

describe('flock and messages', () => {
  const run = (changes: Partial<Design> = {}, birds?: number) =>
    takeoff(saltbox(changes), { prices: SEED_PRICES, ...(birds ? { birds } : {}) });
  const codes = (t: ReturnType<typeof run>) => t.messages.map((m) => m.code);

  it('sizes the Saltbox at 6 roomy, 8 maximum', () =>
    expect(run().flock).toEqual({ roomy: 6, max: 8 }));

  it('flags a flock that is tight or too big', () => {
    expect(codes(run({}, 6))).not.toContain('flock-tight');
    expect(codes(run({}, 7))).toContain('flock-tight');
    expect(run({}, 9).messages[0]).toEqual({ level: 'error', code: 'flock-over-max' });
  });

  it('says what to plan for', () => {
    expect(codes(run())).toEqual(['outdoor-space', 'check-local-rules']);
  });
});

describe('flock size with a run', () => {
  const plan = (design: Design, birds?: number) =>
    takeoff(design, { prices: SEED_PRICES, ...(birds ? { birds } : {}) });
  const attached = (length: 48 | 96 | 144 | 192) =>
    ({ run: { kind: 'attached', length } }) as const;

  it.each([
    ['farmhouse', {}, { roomy: 4, max: 6 }],
    ['farmhouse', attached(48), { roomy: 4, max: 5 }],
    ['farmhouse', attached(96), { roomy: 4, max: 6 }],
    ['garden', {}, { roomy: 10, max: 12 }],
    ['garden', attached(96), { roomy: 5, max: 6 }],
    ['garden', attached(144), { roomy: 8, max: 10 }],
    ['garden', attached(192), { roomy: 10, max: 12 }],
    ['modern', {}, { roomy: 9, max: 12 }],
    ['modern', attached(96), { roomy: 4, max: 6 }],
    ['modern', attached(144), { roomy: 7, max: 9 }],
    ['modern', attached(192), { roomy: 9, max: 12 }],
    ['aframe', {}, { roomy: 5, max: 6 }],
    ['loft', {}, { roomy: 3, max: 4 }],
    ['saltbox', attached(96), { roomy: 6, max: 8 }],
    ['porch', {}, { roomy: 10, max: 12 }],
    ['porch', attached(96), { roomy: 5, max: 6 }],
    ['porch', attached(192), { roomy: 10, max: 12 }],
    ['homestead', {}, { roomy: 12, max: 16 }],
    ['homestead', attached(192), { roomy: 12, max: 16 }],
    ['homestead', attached(96), { roomy: 6, max: 8 }],
  ] as const)('%s %o holds %o', (model, changes, flock) =>
    expect(plan(coop(model, changes)).flock).toEqual(flock),
  );

  it('says what would hold more', () => {
    const tooMany = (design: Design) => messageText('flock-over-max', plan(design, 20));
    expect(tooMany(coop('homestead', attached(96)))).toMatch(/A longer run would fit more/);
    expect(tooMany(coop('loft'))).toMatch(/Homestead can hold up to 16/);
    expect(tooMany(coop('homestead'))).toMatch(/holds 16 at most\.$/);
  });

  it('warns about snow and permits', () => {
    const codes = (d: Design) => plan(d).messages.map((m) => m.code);
    expect(codes(coop('homestead', attached(192)))).toEqual([
      'mesh-top-snow',
      'permit-footprint',
      'check-local-rules',
    ]);
    expect(codes(coop('saltbox', attached(96)))).not.toContain('permit-footprint');
    expect(codes(coop('farmhouse', attached(96)))).toEqual(['check-local-rules']);
    expect(codes(coop('porch', attached(96)))).toEqual(['permit-footprint', 'check-local-rules']);
  });
});

describe('hardware cloth rolls', () => {
  const rolls = (feet: number) =>
    Object.fromEntries([...hardwareCloth(feet, SEED_PRICES)].filter(([, n]) => n > 0));
  it.each([
    [0, {}],
    [5, { 'HC-24x10': 1 }],
    [7, { 'HC-24x10': 2 }],
    [10.1, { 'HC-48x25': 1 }],
    [43.9, { 'HC-48x50': 1 }],
    [70, { 'HC-48x50': 1, 'HC-48x25': 1 }],
    [77.9, { 'HC-48x100': 1 }],
    [116.7, { 'HC-48x100': 1, 'HC-48x25': 1 }],
    [250, { 'HC-48x100': 2, 'HC-48x50': 1 }],
  ])('%f ft', (feet, expected) => expect(rolls(feet)).toEqual(expected));
});

describe('extras', () => {
  const both = { ...MODELS.garden.defaults, extras: ['long-window', 'vent'] } as Design;

  it('go in the address only when there are some, in one order', () => {
    expect(toParams(MODELS.garden.defaults).has('x')).toBe(false);
    expect(toParams(both).get('x')).toBe('long-window.vent');
    expect(fromParams(new URLSearchParams('m=garden&x=vent.long-window.vent'))).toEqual({
      design: both,
      replaced: [],
    });
  });

  it('are left out where a coop or a link gets them wrong', () => {
    for (const text of ['m=farmhouse&x=vent', 'm=garden&x=tower']) {
      const { design, replaced } = fromParams(new URLSearchParams(text));
      expect(design.extras).toEqual([]);
      expect(replaced).toEqual(['x']);
    }
  });

  it('come back after a look at a coop that has none', () => {
    const wishes = wishesIn(both);
    const other = switchTo(MODELS.farmhouse, wishes);
    expect(other.extras).toEqual([]);
    expect(notPossible(other, wishes)).toEqual(['the long window', 'the gable vent']);
    expect(switchTo(MODELS.garden, wishes)).toEqual(both);
    // These come with their own.
    expect(notPossible(MODELS.modern.defaults, wishes)).toEqual(['the gable vent']);
    expect(notPossible(MODELS.loft.defaults, wishes)).toEqual(['the long window']);
  });
});
