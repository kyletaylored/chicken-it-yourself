import { describe, expect, it } from 'vitest';
import { shoppingCsv } from '../src/components/plan/csv';
import { difference, feetAndInches, roughly } from '../src/components/text';
import { NO_SETTINGS, parseSettings } from '../src/components/usePrices';
import { estimate, takeoff } from '../src/engine';
import { cottage, SEED_PRICES } from './helpers';

describe('saved prices', () => {
  it('survive a round trip', () => {
    const settings = {
      prices: { TIE: 1.25, PAVER: 0 },
      owned: ['CAULK' as const],
      taxPercent: 8.25,
    };
    expect(parseSettings(JSON.stringify(settings))).toEqual(settings);
  });

  it.each([null, '', 'nonsense', '[]', '7', '{"prices":5,"owned":"TIE","taxPercent":"8"}'])(
    'ignores unusable text %s',
    (text) => expect(parseSettings(text)).toEqual(NO_SETTINGS),
  );

  it('keeps the good entries and drops the rest', () => {
    const text = JSON.stringify({
      prices: { TIE: 1, CAULK: -4, PAVER: 'free', GONE: 3 },
      owned: ['TIE', 'GONE'],
      taxPercent: 900,
    });
    expect(parseSettings(text)).toEqual({ prices: { TIE: 1 }, owned: ['TIE'], taxPercent: 0 });
  });
});

describe('spreadsheet', () => {
  const plan = takeoff(cottage(), { prices: SEED_PRICES, owned: new Set(['TIE']) });
  const lines = shoppingCsv(plan, 0.0825).trimEnd().split('\r\n');

  it('has a row per item and ends with the estimate', () => {
    expect(lines).toHaveLength(1 + plan.items.length + 4);
    expect(lines.at(-1)).toBe(`,Rough estimate,,,${estimate(plan.subtotal, 0.0825).toFixed(2)},`);
  });

  it('quotes commas and marks what is owned', () => {
    expect(lines).toContain('Garden,"Concrete paver, 12 x 12 in",6,3.00,18.00,');
    expect(lines).toContain('Fasteners,Rafter tie,10,0.90,0.00,yes');
  });
});

it('writes money and heights plainly', () => {
  expect(roughly(1244.91)).toBe('$1,240');
  expect([78.4, -128.92, 0.3].map(difference)).toEqual(['+$78', '−$129', '']);
  expect([92.7, 95.6].map(feetAndInches)).toEqual(['7 ft 9 in', '8 ft 0 in']);
});
