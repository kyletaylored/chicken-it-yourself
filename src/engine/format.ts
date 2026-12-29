import { toSixteenth } from './takeoff/cuts';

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
