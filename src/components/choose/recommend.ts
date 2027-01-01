import type { ModelId } from '../../engine';

/** One coop, with or without a run. It carries its own words, so this page needs no engine. */
export interface Candidate {
  model: ModelId;
  title: string;
  summary: string;
  image: string;
  /** The design, as the designer's address has it. */
  params: string;
  roomy: number;
  max: number;
  /** With contingency, before tax. */
  cost: number;
  /** Feet, short side first. */
  space: readonly [number, number];
  walkIn: boolean;
  run: boolean;
  /** Due for a redesign, so offered only when no newer coop fits as well. */
  older: boolean;
}

/** Feet, short side first. */
export const SPACES = {
  small: [10, 16],
  medium: [12, 24],
  plenty: undefined,
} as const;
export const BUDGETS = { '2000': 2000, '3000': 3000, any: undefined } as const;

export interface Answers {
  hens: number;
  /** Whether the hens need a run, or roam the yard. */
  day: 'run' | 'yard';
  space: keyof typeof SPACES;
  walkIn: 'yes' | 'any';
  budget: keyof typeof BUDGETS;
}

export const START: Answers = {
  hens: 6,
  day: 'run',
  space: 'plenty',
  walkIn: 'any',
  budget: 'any',
};
export const MAX_HENS = 99;

/** What a coop doesn't have, worst first. */
export type Miss = 'hens' | 'run' | 'space' | 'walkIn' | 'budget' | 'tight';
const WORST_FIRST = ['hens', 'run', 'space', 'walkIn', 'budget', 'tight'] as const;

export interface Pick {
  coop: Candidate;
  misses: Miss[];
}

function missesOf(coop: Candidate, { hens, day, space, walkIn, budget }: Answers): Miss[] {
  const [room, limit] = [SPACES[space], BUDGETS[budget]];
  const missing: Record<Miss, boolean> = {
    hens: hens > coop.max,
    run: day === 'run' && !coop.run,
    space: !!room && (coop.space[0] > room[0] || coop.space[1] > room[1]),
    walkIn: walkIn === 'yes' && !coop.walkIn,
    budget: !!limit && coop.cost > limit,
    tight: hens > coop.roomy && hens <= coop.max,
  };
  return WORST_FIRST.filter((m) => missing[m]);
}

/**
 * The cheapest of the newer coops that fit every answer, and the next one of another kind. If none fits, the
 * one that misses the least important answers comes first.
 */
export function recommend(
  coops: readonly Candidate[],
  answers: Answers,
): { best: Pick; other?: Pick } {
  const weight = (misses: Miss[]) =>
    misses.reduce((sum, m) => sum + 2 ** (WORST_FIRST.length - WORST_FIRST.indexOf(m)), 0);
  const picks = coops
    .map((coop) => ({ coop, misses: missesOf(coop, answers) }))
    .sort(
      (a, b) =>
        (a.misses.includes('hens') && b.misses.includes('hens') ? b.coop.max - a.coop.max : 0) ||
        weight(a.misses) - weight(b.misses) ||
        Number(a.coop.older) - Number(b.coop.older) ||
        a.coop.cost - b.coop.cost,
    );
  const best = picks[0]!;
  const other = picks.find(({ coop }) => coop.model !== best.coop.model);
  // A second idea has to be about as good as the first.
  const close =
    other &&
    !other.misses.includes('hens') &&
    weight(other.misses) <= Math.max(weight(best.misses), weight(['budget']));
  return other && close ? { best, other } : { best };
}

const pick = <T extends string>(value: string | null, from: Record<T, unknown>, normal: T): T =>
  value !== null && Object.hasOwn(from, value) ? (value as T) : normal;

/** Addresses are untrusted: anything unusable gives the starting answer. */
export function readAnswers(params: URLSearchParams): Answers {
  const hens = params.get('hens') ?? '';
  return {
    hens: /^[1-9]\d?$/.test(hens) ? Number(hens) : START.hens,
    day: pick(params.get('day'), { run: 0, yard: 0 }, START.day),
    space: pick(params.get('space'), SPACES, START.space),
    walkIn: pick(params.get('walkin'), { yes: 0, any: 0 }, START.walkIn),
    budget: pick(params.get('budget'), BUDGETS, START.budget),
  };
}

export const writeAnswers = ({ hens, day, space, walkIn, budget }: Answers) =>
  new URLSearchParams({ hens: String(hens), day, space, walkin: walkIn, budget }).toString();
