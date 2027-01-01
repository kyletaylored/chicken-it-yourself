import type { Prices, Sku } from '../catalog/prices';
import type { Layout, Part } from '../types';
import type { Sheet } from './sheets';

export type Quantities = Map<Sku, number>;

/** Items bought by area or count rather than cut from boards (PRD section 8.3). */
export function areaAndCountItems(
  { design, parts, facts }: Layout,
  sheets: readonly Sheet[],
  prices: Prices,
): Quantities {
  const qty: Quantities = new Map();
  const buy = (sku: Sku, n: number) => {
    if (n > 0) qty.set(sku, (qty.get(sku) ?? 0) + n);
  };
  const count = (match: (p: Part) => boolean) => parts.filter(match).length;

  const { roofLengthIn, roofWidthIn, coopFloorSqFt } = facts;
  const { lidRoofIn = 0 } = facts;
  /** Breezeway's metal is screwed to purlins. Every other roof has plywood under it. */
  const sheathed = design.roof === 'shingle' || design.model !== 'breezeway';
  const roofArea = (roofLengthIn * roofWidthIn) / 144;

  buy(
    'PAVER',
    count((p) => p.material === 'PAVER'),
  );
  buy('ANCHOR', facts.anchors ?? 0);
  // Stores sell half sheets too.
  buy('PLY-23/32', facts.floorSheets ?? Math.ceil(coopFloorSqFt / 16) / 2);
  if (design.floor === 'vinyl') {
    buy('VINYL-SF', Math.ceil(coopFloorSqFt * 1.25));
    buy('VINYL-ADH', 1);
  }

  // Counted from the layout: going by area came up a sheet short on some designs.
  buy('CDX-15/32', sheets.filter((s) => s.sku === 'CDX-15/32').length);
  const gable = design.roofShape === 'gable';
  // Both low edges of a gable, and the foam and tape under both sides of its ridge cap.
  const sides = gable ? 2 : 1;
  const lowEdges = sides * roofWidthIn;
  const slopingEdges = 2 * roofLengthIn;
  /** 10 ft lengths, with 5% for laps and corners. */
  const lengths = (inches: number) => Math.ceil((inches * 1.05) / 120);
  if (!gable) buy('HIGHCAP-10', lengths(roofWidthIn));
  if (design.roof === 'shingle') {
    buy('UNDERLAY', 1);
    buy('DRIP-10', lengths(lowEdges + slopingEdges));
    buy('STARTER', Math.ceil((lowEdges + slopingEdges) / 1200));
    // The ridge takes a foot-wide strip of cut-up shingles.
    const ridge = gable ? roofWidthIn / 12 : 0;
    const lid = (lidRoofIn * 52) / 144;
    buy('SHINGLE-BDL', Math.ceil((roofArea * 1.15 + ridge + lid) / 33.3));
    buy('ROOF-FAST', 1);
  } else {
    if (sheathed) buy('UNDERLAY', 1);
    buy('DRIP-10', lengths(lowEdges));
    buy('SIDETRIM-10', lengths(slopingEdges));
    // Whole and half 8 ft panels. Every other length comes from 10 ft ones.
    const whole = [48, 96].includes(roofLengthIn / sides);
    const across = Math.ceil(roofWidthIn / 24);
    const panels = Math.ceil((across * roofLengthIn + lidRoofIn) / (whole ? 96 : 120));
    buy(whole ? 'METAL-26x8' : 'METAL-26x10', panels);
    if (gable) buy('RIDGECAP-10', Math.ceil(roofWidthIn / 120));
    // The strips under the low edge and under the cap have opposite shapes, so they are not shared.
    buy('RIDGECLOSURE', 2 * Math.ceil(lowEdges / 144));
    // Under the closures and the side trim. Below 4 in 12, between the panels too.
    const laps = facts.roofRise < 4 ? (across - 1) * roofLengthIn : 0;
    buy('BUTYL', Math.ceil((2 * lowEdges + slopingEdges + laps) / 600));
    buy('ROOF-FAST', Math.ceil(roofArea / 70));
  }
  for (const { name, shape } of parts)
    if (name === 'Nest lid seal') buy('RUBBER-FT', Math.ceil((shape.to - shape.from) / 12));
  // One where each rafter crosses a wall: twice under a slanted roof, once in each half of a gable.
  buy('TIE', (gable ? 1 : 2) * count((p) => p.name === 'Rafter'));

  const { count: windows, type, size } = design.windows;
  const named = (name: string) => count((p) => p.name === name);
  const [doors, walkIn, gates] = [named('Access door'), named('Walk-in door'), named('Gate mesh')];
  if (type === 'slider') buy(`WIN-${size}`, windows);
  buy(
    'WIN-10x35',
    count((p) => p.name === 'Shed window 10 x 35' && !p.unit),
  );
  buy(
    'ACRYLIC-18x24',
    count((p) => p.material === 'ACRYLIC'),
  );
  buy(
    'VENT-12x12',
    count((p) => p.material === 'VENT' && !p.unit),
  );
  const hatches = named('Hatch plywood');
  for (const sku of ['STRUT-PR', 'WEATHERSTRIP', 'EPDM-5x5'] as const) buy(sku, hatches);
  const shutters = type === 'shutter' ? windows : 0;
  // Their gates are about 6 ft tall, so like the walk-in door they hang on two pairs.
  const tallGate = ['breezeway', 'farmhouse', 'garden', 'modern', 'loft'].includes(design.model);
  const gatePairs = tallGate ? 2 * gates : gates;
  buy('HINGE-PR', doors + 2 * (walkIn + hatches) + gatePairs + design.nestBanks + shutters);
  // Saltbox's two doors share theirs, across the joint.
  const latched = (design.model === 'saltbox' ? 1 : doors) + walkIn + hatches + gates;
  buy('LATCH', 2 * (latched + design.nestBanks) + shutters);
  buy('AUTODOOR', 1);

  hardwareCloth(facts.hardwareClothFt, prices).forEach((n, sku) => buy(sku, n));
  buy('SCREW-HC', Math.ceil(facts.hardwareClothFt / 50));
  const large = ['garden', 'modern', 'loft', 'breezeway', 'homestead'].includes(design.model);
  buy('SCREW-3', large ? 2 : 1);
  if (design.run.kind !== 'none') buy('SCREW-3', 1);
  buy('SCREW-158', 1);
  buy('CAULK', 2);
  // Each nest bank adds about 7 sq ft and covers 2 of the wall.
  buy('STAIN-GAL', Math.ceil(((facts.sidingSqFt + 5 * design.nestBanks) * 1.6) / 250));
  return qty;
}

/** Cheapest mix of rolls covering `feet` of 48 in wide mesh. */
export function hardwareCloth(feet: number, prices: Prices): Quantities {
  if (feet <= 0) return new Map();
  // Ten feet of the 24 in roll covers the same area as five feet of 48 in. It suits the narrow
  // strips and window screens of a coop, but not run panels.
  const small = Math.ceil(feet / 5);
  let best: { cost: number; rolls: Quantities } | undefined =
    feet <= 10
      ? { cost: small * prices['HC-24x10'], rolls: new Map([['HC-24x10', small]]) }
      : undefined;
  for (let hundreds = 0; hundreds <= Math.ceil(feet / 100); hundreds++)
    for (let fifties = 0; fifties <= 2; fifties++)
      for (let quarters = 0; quarters <= 2; quarters++) {
        if (hundreds * 100 + fifties * 50 + quarters * 25 < feet) continue;
        const rolls: Quantities = new Map([
          ['HC-48x100', hundreds],
          ['HC-48x50', fifties],
          ['HC-48x25', quarters],
        ]);
        const cost = [...rolls].reduce((sum, [sku, n]) => sum + n * prices[sku], 0);
        if (!best || cost < best.cost) best = { cost, rolls };
      }
  return best!.rolls;
}
