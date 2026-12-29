/** PRD section 6.1. Inches unless noted. */
export const GRID = 48;
export const SPACING = 24;
export const KERF = 1 / 8;
export const RISE = 0.25;
export const COS = 12 / Math.sqrt(153);
export const SIN = 3 / Math.sqrt(153);

export const LUMBER_T = 1.5;
export const D2X4 = 3.5;
export const TRIM_T = 0.75;
export const SIDING_T = 19 / 32;
export const DECK_PLY_T = 23 / 32;
export const PLY_T = 15 / 32;

export const LEG_LENGTH = 31.875;
export const RAISED_FLOOR = LEG_LENGTH + DECK_PLY_T;
export const SIDING_LAP = 1.4375;
export const PAVER_T = 2;

/**
 * Extra height of the back wall frame. A flat plate under a 3:12 rafter only touches it along one
 * edge; raising the back plate gives both walls the same 3-1/2" x 7/8" birdsmouth seat.
 */
export const BACK_PLATE_LIFT = D2X4 * RISE;
