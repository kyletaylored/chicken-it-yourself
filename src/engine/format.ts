import { toSixteenth } from './takeoff/cuts';

/** [24, 37.5] -> "24 x 37-1/2 in" */
export const formatSize = ([a, b]: readonly [number, number]) =>
  `${formatInches(a).replace(' in', '')} x ${formatInches(b)}`;

/** 38.375 -> "38-3/8 in". Rounds down to the nearest 1/16, like the cut list. */
export function formatInches(length: number): string {
  const rounded = toSixteenth(length);
  const whole = Math.floor(rounded);
  let top = Math.round((rounded - whole) * 16);
  if (top === 0) return `${whole} in`;
  let bottom = 16;
  while (top % 2 === 0) {
    top /= 2;
    bottom /= 2;
  }
  return whole ? `${whole}-${top}/${bottom} in` : `${top}/${bottom} in`;
}

/** 97.34 -> 8' 1-3/8". For sizes on drawings, to the nearest 1/8. */
export function formatFeet(length: number): string {
  const rounded = Math.round(length * 8) / 8;
  const feet = Math.floor(rounded / 12);
  const inches = rounded - feet * 12;
  if (!inches) return `${feet}'`;
  const text = formatInches(inches).replace(' in', '"');
  // 5' 1/2" reads like five and a half feet.
  return `${feet ? `${feet}' ${inches < 1 ? '0-' : ''}` : ''}${text}`;
}
