export type Aisle =
  | 'Lumber'
  | 'Sheet goods'
  | 'Roofing'
  | 'Mesh'
  | 'Doors and windows'
  | 'Finish'
  | 'Fasteners'
  | 'Garden';

export interface PriceBookItem {
  name: string;
  aisle: Aisle;
  price: number;
  /** "assumed" prices are placeholders the owner still needs to replace. */
  basis: 'listing' | 'assumed';
}

/** When the prices below were last reviewed. Update it together with the prices. */
export const PRICES_CHECKED = '2026-12-28';

const item = (
  name: string,
  aisle: Aisle,
  price: number,
  basis: PriceBookItem['basis'] = 'assumed',
): PriceBookItem => ({ name, aisle, price, basis });

/** PRD section 9.1. Order here is the order of the shopping list. */
export const PRICE_BOOK = {
  'SPF-2x3x8': item('2x3x8 stud', 'Lumber', 3.6),
  'SPF-2x4x8': item('2x4x8 stud', 'Lumber', 4.4, 'listing'),
  'SPF-2x4x10': item('2x4x10', 'Lumber', 6.75),
  'SPF-2x6x8': item('2x6x8', 'Lumber', 7.5),
  'SPF-2x6x10': item('2x6x10', 'Lumber', 9.75),
  'PT-2x4x8': item('Pressure-treated 2x4x8', 'Lumber', 4.9, 'listing'),
  'PT-4x4x8': item('Pressure-treated 4x4x8', 'Lumber', 11.5),
  'PT-4x4x10': item('Pressure-treated 4x4x10', 'Lumber', 15.5),
  'PINE-1x4x8': item('1x4x8 trim board', 'Lumber', 6),
  'PINE-1x2x8': item('1x2x8 trim board', 'Lumber', 3),
  'T111-19/32': item(
    'T1-11 siding 4x8, 19/32 in, stamped for a 24 in span',
    'Sheet goods',
    44.78,
    'listing',
  ),
  'PLY-23/32': item('Sheathing plywood 4x8, 23/32 in', 'Sheet goods', 41.2, 'listing'),
  'CDX-15/32': item('CDX plywood 4x8, 15/32 in', 'Sheet goods', 33.4, 'listing'),
  'HC-24x10': item('Hardware cloth 1/2 in, 24 in x 10 ft', 'Mesh', 22),
  'HC-48x25': item('Hardware cloth 1/2 in, 48 in x 25 ft', 'Mesh', 75),
  'HC-48x50': item('Hardware cloth 1/2 in, 48 in x 50 ft', 'Mesh', 135),
  'HC-48x100': item('Hardware cloth 1/2 in, 48 in x 100 ft', 'Mesh', 235.4, 'listing'),
  'SHINGLE-BDL': item('Architectural shingles, bundle', 'Roofing', 44.97, 'listing'),
  STARTER: item('Starter strip shingles, 100 ft bundle', 'Roofing', 50),
  UNDERLAY: item('Roof underlayment, roll of at least 400 sq ft', 'Roofing', 35),
  'ZFLASH-10': item('Z-flashing for 5/8 in siding, 10 ft', 'Roofing', 9),
  'DRIP-10': item('Drip edge, 10 ft', 'Roofing', 9),
  'METAL-26x10': item('Corrugated metal panel, 26 in x 10 ft', 'Roofing', 32),
  'METAL-26x8': item('Corrugated metal panel, 26 in x 8 ft', 'Roofing', 25.6),
  'RIDGECAP-10': item('Ridge cap, 10 ft', 'Roofing', 22),
  'SIDETRIM-10': item('Metal roof side (gable) trim, 10 ft', 'Roofing', 18),
  'BENDTRIM-10': item('Metal trim for the bend in a barn (gambrel) roof, 10 ft', 'Roofing', 20),
  'HIGHCAP-10': item('High-edge cap for a one-slope roof, 10 ft', 'Roofing', 20),
  'EPDM-5x5': item('EPDM rubber sheet, 5 x 5 ft', 'Roofing', 25),
  RIDGECLOSURE: item('Foam closure strips, 12 ft pack', 'Roofing', 8),
  BUTYL: item('Butyl sealing tape, 50 ft roll', 'Roofing', 12),
  'WIN-12x18': item(
    'Shed window, 12x18, flush mount, with screen',
    'Doors and windows',
    50,
    'listing',
  ),
  'WIN-18x23': item(
    'Shed window, 18x23, flush mount, with screen',
    'Doors and windows',
    61,
    'listing',
  ),
  'WIN-10x35': item(
    'Shed transom window, 10x35, flush mount, fixed, tempered',
    'Doors and windows',
    60,
  ),
  'ACRYLIC-18x24': item('Clear acrylic sheet, 1/4 in, 18 x 24 in', 'Doors and windows', 25),
  'VENT-12x12': item('Louvered gable vent, 12 x 12 in', 'Doors and windows', 20),
  'STRUT-PR': item('Gas struts, pair, matched to the weight of the hatch', 'Doors and windows', 40),
  WEATHERSTRIP: item('Foam weatherstrip, 17 ft roll', 'Doors and windows', 7),
  'VINYL-SF': item('Sheet vinyl, per sq ft', 'Finish', 1.5, 'listing'),
  'VINYL-ADH': item('Vinyl adhesive and edge sealant', 'Finish', 18),
  'SCREW-3': item('3 in exterior screws, 5 lb box', 'Fasteners', 32),
  'SCREW-158': item('1-5/8 in exterior screws, 5 lb box', 'Fasteners', 30),
  'SCREW-HC': item('Screws and washers for hardware cloth', 'Fasteners', 15),
  'ROOF-FAST': item('Roofing nails or gasketed screws, box', 'Fasteners', 15),
  TIE: item('Rafter tie', 'Fasteners', 0.9),
  'HINGE-PR': item('Small exterior hinges, pair', 'Doors and windows', 8),
  THINGE: item('T-hinge, 6 in, black, with screws', 'Doors and windows', 8),
  BOLT: item('Barrel bolt, 4 in, black, with a hole for a clip', 'Doors and windows', 7),
  CLIP: item('Spring clip, small, to lock a barrel bolt', 'Doors and windows', 2),
  LATCH: item('Toggle latch for a lid, with a safety catch', 'Doors and windows', 8),
  AUTODOOR: item('Automatic chicken door', 'Doors and windows', 130),
  'RUBBER-FT': item('EPDM rubber strip, 6 in wide, per ft', 'Finish', 2),
  CAULK: item('Exterior caulk', 'Finish', 7),
  'STAIN-GAL': item('Exterior stain, gallon', 'Finish', 38),
  PAVER: item('Concrete paver, 12 x 12 in', 'Garden', 3),
  ANCHOR: item('Screw-in ground anchor, with strap', 'Garden', 9),
} as const satisfies Record<string, PriceBookItem>;

export type Sku = keyof typeof PRICE_BOOK;
export type Prices = Record<Sku, number>;

export const SKUS = Object.keys(PRICE_BOOK) as Sku[];

export const currentPrices = (): Prices =>
  Object.fromEntries(SKUS.map((sku) => [sku, PRICE_BOOK[sku].price])) as Prices;
