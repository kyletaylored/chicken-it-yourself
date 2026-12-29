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
  const roofArea = (roofLengthIn * roofWidthIn) / 144;
  const sheathed =
    design.roof === 'shingle' || (design.roof === 'metal' && design.model !== 'breezeway');

  buy(
    'PAVER',
    count((p) => p.material === 'PAVER'),
  );
  buy('PLY-23/32', coopFloorSqFt / 32);
  if (design.floor === 'vinyl') {
    buy('VINYL-SF', Math.ceil(coopFloorSqFt * 1.25));
    buy('VINYL-ADH', 1);
  }

  // Counted from the layout: going by area came up a sheet short on some designs.
  buy('CDX-15/32', sheets.filter((s) => s.sku === 'CDX-15/32').length);
  if (sheathed) {
    buy('UNDERLAY', 1);
    buy('DRIP-10', Math.ceil((2 * (roofLengthIn + roofWidthIn)) / 120));
  } else buy('RIDGECLOSURE', 2);
  if (design.roof === 'shingle') {
    buy('SHINGLE-BDL', Math.ceil((roofArea * 1.15) / 33.3));
    buy('ROOF-FAST', 1);
  } else {
    const panels = Math.ceil(roofWidthIn / 24);
    // A 5 ft roof uses half of each 10 ft panel.
    buy(
      design.roof === 'metal' ? 'METAL-26x10' : 'PVC-26x10',
      roofLengthIn <= 60 ? Math.ceil(panels / 2) : panels,
    );
    buy('ROOF-FAST', Math.ceil(roofArea / 70));
  }
  buy('TIE', 2 * count((p) => p.name === 'Rafter'));

  const { count: windows, type, size } = design.windows;
  const doors = count((p) => p.name === 'Access door');
  if (type === 'slider') buy(`WIN-${size}`, windows);
  const shutters = type === 'shutter' ? windows : 0;
  buy('HINGE-PR', doors + design.nestBanks + shutters);
  buy('LATCH', 2 * (doors + design.nestBanks) + shutters);
  buy('POPKIT', 1);

  hardwareCloth(facts.hardwareClothFt, prices).forEach((n, sku) => buy(sku, n));
  buy('SCREW-HC', Math.ceil(facts.hardwareClothFt / 50));
  buy('SCREW-3', design.model === 'bantam' || design.model === 'cottage' ? 1 : 2);
  buy('SCREW-158', 1);
  buy('CAULK', 2);
  buy('STAIN-GAL', Math.ceil((facts.sidingSqFt * 1.6) / 250));
  return qty;
}

/** Cheapest mix of rolls covering `feet` of 48 in wide mesh. */
export function hardwareCloth(feet: number, prices: Prices): Quantities {
  if (feet <= 0) return new Map();
  // Ten feet of the 24 in roll covers the same area as five feet of 48 in.
  if (feet <= 5) return new Map([['HC-24x10', 1]]);
  let best: { cost: number; rolls: Quantities } | undefined;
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
