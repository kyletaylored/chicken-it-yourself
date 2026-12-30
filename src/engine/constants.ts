/** PRD section 6.1. Inches unless noted. */
export const GRID = 48;
export const SPACING = 24;
export const KERF = 1 / 8;
export const RISE = 0.25;
export const COS = 12 / Math.sqrt(153);
export const SIN = 3 / Math.sqrt(153);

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

/** Breezeway's coop stands inside its run panels, whose mid rail is level with its floor frame. */
export const LEG_LENGTH = 31.875;
export const RAISED_FLOOR = LEG_LENGTH + DECK_PLY_T;
export const SIDING_LAP = 1.4375;
/** Elsewhere the siding reaches 1/32 in past the bottom of the floor frame. */
export const FULL_LAP = 4.25;
export const PAVER_T = 2;

/**
 * Extra height of the back wall frame. A flat plate under a 3:12 rafter only touches it along one
 * edge; raising the back plate gives both walls the same 3-1/2" x 7/8" birdsmouth seat.
 */
export const BACK_PLATE_LIFT = D2X4 * RISE;

/** Back siding and trim sit slightly low so they clear the underside of the sloping rafters. */
export const BACK_DROP = 3 / 8;
/** Siding plus trim: how far the finished corners stand out from the framing. */
export const OUT = SIDING_T + TRIM_T;
/** Corner trim covers this much of the front, measured from the corner of the framing. */
export const TRIM_EDGE = D2X4 - OUT;
