/** PRD section 6.1. Inches unless noted. */
export const GRID = 48;
export const SPACING = 24;
export const KERF = 1 / 8;

export const LUMBER_T = 1.5;
export const D2X3 = 2.5;
export const D2X4 = 3.5;
export const D2X6 = 5.5;
export const TRIM_T = 0.75;
/** Width of a 1x2. */
export const TRIM_1X2 = 1.5;
export const SIDING_T = 19 / 32;
export const DECK_PLY_T = 23 / 32;
export const PLY_T = 15 / 32;

/** The siding reaches 1/32 in past the bottom of the floor frame. */
export const FULL_LAP = 4.25;
export const PAVER_T = 2;

/** Siding plus trim: how far the finished corners stand out from the framing. */
export const OUT = SIDING_T + TRIM_T;
/** Corner trim covers this much of the front, measured from the corner of the framing. */
export const TRIM_EDGE = D2X4 - OUT;
