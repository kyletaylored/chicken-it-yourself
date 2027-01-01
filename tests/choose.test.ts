import { describe, expect, it } from 'vitest';
import { candidates } from '../src/components/choose/candidates';
import {
  BUDGETS,
  readAnswers,
  recommend,
  SPACES,
  START,
  writeAnswers,
  type Answers,
} from '../src/components/choose/recommend';
import { estimate, fromParams, takeoff } from '../src/engine';

const coops = candidates();
const ask = (answers: Partial<Answers> = {}) => {
  const { best, other } = recommend(coops, { ...START, ...answers });
  return { best: best.coop.title, misses: best.misses, other: other?.coop.title };
};

const every: Answers[] = [1, 3, 4, 6, 8, 9, 12, 13, 16, 17, 40].flatMap((hens) =>
  (['run', 'yard'] as const).flatMap((day) =>
    (['small', 'medium', 'plenty'] as const).flatMap((space) =>
      (['yes', 'any'] as const).flatMap((walkIn) =>
        (['2000', '3000', 'any'] as const).map((budget) => ({ hens, day, space, walkIn, budget })),
      ),
    ),
  ),
);

describe('Help me choose', () => {
  it('A1: suggests a Saltbox with an 8x8 run for 6 hens', () => {
    expect(ask()).toEqual({
      best: 'Saltbox with an 8 ft run',
      misses: [],
      other: 'Modern with a 12 ft run',
    });
  });

  it.each([
    [{ hens: 3 }, 'Loft', []],
    [{ hens: 3, day: 'yard' }, 'Farmhouse', []],
    [{ hens: 5, day: 'yard' }, 'A-frame', []],
    [{ hens: 6, day: 'yard' }, 'Saltbox', []],
    [{ hens: 6, walkIn: 'yes' }, 'Modern with a 12 ft run', []],
    [{ hens: 12 }, 'Homestead with a 16 ft run', []],
    [{ hens: 9, day: 'yard', walkIn: 'yes' }, 'Modern', []],
    [{ hens: 6, space: 'small' }, 'Farmhouse with a 6 ft run', ['tight']],
    // More than is comfortable, but they fit.
    [{ hens: 15 }, 'Homestead with a 16 ft run', ['tight']],
    // Nothing holds this many.
    [{ hens: 20 }, 'Homestead with a 16 ft run', ['hens']],
  ] as [Partial<Answers>, string, string[]][])('%o gives the %s', (answers, best, misses) => {
    expect(ask(answers)).toMatchObject({ best, misses });
  });

  it('never leaves a problem unsaid, and never skips a coop that fits everything', () => {
    for (const answers of every) {
      const { best, other } = recommend(coops, answers);
      const room = SPACES[answers.space];
      const limit = BUDGETS[answers.budget];
      const fits = coops.filter(
        (c) =>
          c.roomy >= answers.hens &&
          (answers.day === 'yard' || c.run) &&
          (answers.walkIn === 'any' || c.walkIn) &&
          (!room || (c.space[0] <= room[0] && c.space[1] <= room[1])) &&
          (!limit || c.cost <= limit),
      );
      const note = JSON.stringify(answers);
      expect(best.misses.length === 0, note).toBe(fits.length > 0);
      const newer = fits.filter((c) => !c.older);
      const from = newer.length ? newer : fits;
      if (fits.length) expect(best.coop.cost, note).toBe(Math.min(...from.map((c) => c.cost)));
      if (other) expect(other.coop.model, note).not.toBe(best.coop.model);
      if (other) expect(other.misses, note).not.toContain('hens');
    }
  });

  it('opens the coop it shows, at the same price', () => {
    for (const { params, cost, max, model } of coops) {
      const { design, replaced } = fromParams(new URLSearchParams(params));
      expect(replaced).toEqual([]);
      const plan = takeoff(design);
      expect([design.model, estimate(plan.subtotal), plan.flock.max]).toEqual([model, cost, max]);
    }
  });

  it('keeps answers in the address, and ignores nonsense', () => {
    for (const answers of every)
      expect(readAnswers(new URLSearchParams(writeAnswers(answers)))).toEqual(answers);
    const bad = new URLSearchParams('hens=0&day=toString&space=&walkin=no&budget=5');
    expect(readAnswers(bad)).toEqual(START);
  });
});
