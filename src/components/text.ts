import { PRICES_CHECKED, type Design, type MessageCode, type Takeoff } from '../engine';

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
  pvc: 'Corrugated PVC',
};
export const FLOOR_NAMES: Record<Design['floor'], string> = {
  vinyl: 'Sheet vinyl',
  bare: 'Bare plywood',
};
export const WINDOW_NAMES: Record<Design['windows']['type'], string> = {
  slider: 'Sliding glass',
  shutter: 'Screen with a shutter',
};
export const COLOR_NAMES: Record<Design['color'], string> = {
  'barn-red': 'Barn red',
  white: 'White',
  sage: 'Sage',
  'slate-blue': 'Slate blue',
  charcoal: 'Charcoal',
  'natural-cedar': 'Natural cedar',
};
export const windowSize = (size: Design['windows']['size']) => `${size.replace('x', ' x ')} in`;

export function describeWindows({ count, type, size }: Design['windows']): string {
  if (!count) return 'None';
  return `${count}, ${WINDOW_NAMES[type].toLowerCase()}, ${windowSize(size)}`;
}

export const flockText = ({ flock }: Takeoff) =>
  `${plural(flock.roomy, 'hen')} with room to spare, ${flock.max} at most`;

export function messageText(code: MessageCode, { flock }: Takeoff): string {
  switch (code) {
    case 'flock-over-max':
      return `That's too many hens. This coop holds ${flock.max} at most.`;
    case 'flock-tight':
      return `They'll fit, but ${flock.roomy} is more comfortable.`;
    case 'outdoor-space':
      return 'This coop has no run. Plan on at least 8 sq ft of outdoor space per hen; 10 is better.';
    case 'pvc-enclosed':
      return "PVC panels are light and can make a closed coop hot. Check the maker's guidance before you buy.";
    case 'mesh-top-snow':
      return 'Snow can pile up on a wire mesh top. Clear it promptly.';
    case 'permit-footprint':
      return 'Many places start asking for a permit at about this size. Ask your building office.';
    case 'check-local-rules':
      return 'Check zoning, property line and HOA rules before you build.';
  }
}
