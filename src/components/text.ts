import { MODELS, PRICES_CHECKED, type Design, type MessageCode, type Takeoff } from '../engine';
import type { Extra } from '../engine/design';

export const dollars = (n: number) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });

/** Estimates are rough, so they are shown to the nearest $10. */
export const roughly = (n: number) => `$${(Math.round(n / 10) * 10).toLocaleString('en-US')}`;

/** "+$78", "−$129", or nothing when the change is under a dollar. */
export function difference(n: number): string {
  const whole = Math.round(n);
  if (whole === 0) return '';
  return `${whole > 0 ? '+' : '−'}$${Math.abs(whole).toLocaleString('en-US')}`;
}

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export function feetAndInches(inches: number): string {
  const whole = Math.round(inches);
  return `${Math.floor(whole / 12)} ft ${whole % 12} in`;
}

const longDate = (date: Date, timeZone?: string) =>
  date.toLocaleDateString('en-US', {
    dateStyle: 'long',
    ...(timeZone ? { timeZone } : {}),
  });
export const today = () => longDate(new Date());
export const pricesChecked = longDate(new Date(`${PRICES_CHECKED}T00:00:00Z`), 'UTC');

export const ROOF_NAMES: Record<Design['roof'], string> = {
  metal: 'Corrugated metal',
  shingle: 'Asphalt shingles',
};
export const SHAPE_NAMES: Record<Design['roofShape'], string> = {
  slant: 'Slanted',
  gable: 'Gable',
  gambrel: 'Barn',
};
export const FLOOR_NAMES: Record<Design['floor'], string> = {
  vinyl: 'Sheet vinyl',
  bare: 'Bare plywood',
};
export const WINDOW_NAMES: Record<Design['windows']['type'], string> = {
  slider: 'Ready-made sliding window',
  shutter: 'Screen with a shutter',
};
export const COLOR_NAMES: Record<Extract<Design['color'], string>, string> = {
  'barn-red': 'Barn red',
  white: 'White',
  sage: 'Sage',
  'slate-blue': 'Slate blue',
  harbor: 'Harbor blue',
  cream: 'Cream',
  charcoal: 'Charcoal',
  'natural-cedar': 'Natural cedar',
};
export const describeColor = (color: Design['color']) =>
  typeof color === 'string'
    ? COLOR_NAMES[color]
    : `Your own: siding ${color.siding}, trim ${color.trim}, doors ${color.doors}`;

export const windowSize = (size: Design['windows']['size']) => `${size.replace('x', ' x ')} in`;

export const EXTRA_NAMES: Record<Extra, string> = {
  'long-window': 'Long window over the nest boxes',
  vent: 'Gable vent in the back',
};

export const hasLongWindow = ({ model, extras }: Design) =>
  Boolean(MODELS[model].longWindow) || extras.includes('long-window');

export function describeWindows(design: Design): string {
  const { count, type, size } = design.windows;
  const { squareWindow } = MODELS[design.model];
  const long = hasLongWindow(design);
  if (squareWindow) return 'One square one, 12 x 12 in, clear acrylic';
  if (!count) return long ? 'Only the long one, 10 x 35 in' : 'None';
  const others = `${count}, ${WINDOW_NAMES[type].toLowerCase()}, ${windowSize(size)}`;
  return long ? `${others}, plus a long one, 10 x 35 in` : others;
}

const lowerFirst = (text: string) => text[0]!.toLowerCase() + text.slice(1);

export const describeRoof = ({ roof, roofShape }: Design) =>
  `${SHAPE_NAMES[roofShape]}, ${lowerFirst(ROOF_NAMES[roof])}`;

const feetText = (feet: number) =>
  Number.isInteger(feet) ? `${feet} ft` : feetAndInches(feet * 12);
const shortFirst = (model: Design['model']) => [...MODELS[model].size].sort((a, b) => a - b);
/** Footprint, short side first: 4 ft by 6 ft. */
export const footprint = (model: Design['model']) => shortFirst(model).map(feetText).join(' by ');

/** 4x6 ft, where both sides are whole feet. */
export const shortSize = (model: Design['model']) => {
  const sides = shortFirst(model);
  return sides.every(Number.isInteger) ? `${sides.join('x')} ft` : footprint(model);
};

export const sizeText = ({ model, run }: Design): string => {
  const coop = footprint(model);
  return run.kind === 'none' ? coop : `${coop}, plus the run`;
};

export function describeRun({ model, run }: Design): string {
  const { addOnRun, builtInRun, size } = MODELS[model];
  if (builtInRun) return 'Built in';
  if (!addOnRun) return 'None';
  if (run.kind === 'none') return 'None';
  if (addOnRun.roofed) return `${feetText(size[1])} by ${run.length / 12} ft, under the same roof`;
  const place = run.kind === 'attached' ? 'attached to the coop' : 'standing on its own';
  return `8 ft by ${run.length / 12} ft, ${place}`;
}

export const flockText = ({ flock }: Takeoff) =>
  `${plural(flock.roomy, 'hen')} with room to spare, ${flock.max} at most`;

/** The choices in a design, as short lines. */
export function describeDesign(plan: Takeoff): [string, string][] {
  const { design, facts } = plan.layout;
  return [
    ['Flock', flockText(plan)],
    ['Size', `${sizeText(design)}. ${feetAndInches(plan.overallHeightIn)} tall`],
    ['Run', describeRun(design)],
    ['Roof', describeRoof(design)],
    ['Floor', FLOOR_NAMES[design.floor]],
    ['Windows', describeWindows(design)],
    ...(design.extras.includes('vent') ? [['Vent', 'In the back peak'] as [string, string]] : []),
    ['Nest boxes', String(facts.nestBoxes)],
    ['Color', describeColor(design.color)],
  ];
}

export function messageText(code: MessageCode, plan: Takeoff): string {
  const { flock } = plan;
  switch (code) {
    case 'flock-over-max':
      return `That's too many hens. This coop holds ${flock.max} at most.${moreRoom(plan)}`;
    case 'flock-tight':
      return `They'll fit, but ${flock.roomy} is more comfortable.`;
    case 'outdoor-space':
      return plan.layout.design.run.kind === 'detached'
        ? 'Your hens will need you to walk them to this run, so the flock size counts only the coop.'
        : 'This coop has no run. Plan on at least 8 sq ft of outdoor space per hen; 10 is better.';
    case 'mesh-top-snow':
      return 'Snow can pile up on a wire mesh top. Clear it promptly.';
    case 'permit-footprint':
      return 'Many places start asking for a permit at about this size. Ask your building office.';
    case 'check-local-rules':
      return 'Check zoning, property line and HOA rules before you build.';
  }
}

/** What would fit a bigger flock. */
function moreRoom({ flock, layout: { design, facts } }: Takeoff): string {
  const runDecides = facts.runSqFt > 0 && facts.coopFloorSqFt / 4 > flock.max;
  if (design.run.kind === 'attached' && runDecides) return ' A longer run would fit more.';
  return design.model === 'barn' ? '' : ' The Little barn can hold up to 16.';
}

/** Made by scripts/pictures.mjs from the same 3D view as the designer. */
export const coopImage = (
  model: Design['model'],
  view?: 'run' | 'front' | 'back' | 'inside' | 'apart',
) => `${import.meta.env.BASE_URL}coops/${model}${view ? `-${view}` : ''}.webp`;
