import { useCallback, useLayoutEffect, useMemo, useState } from 'react';
import { currentPrices, SKUS, type Prices, type Sku } from '../engine';

export interface PriceSettings {
  /** Prices the builder typed over ours. */
  prices: Partial<Prices>;
  owned: readonly Sku[];
  taxPercent: number;
}

const KEY = 'ciy-prices-v1';
export const NO_SETTINGS: PriceSettings = { prices: {}, owned: [], taxPercent: 0 };

export const validPrice = (n: unknown): n is number =>
  typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 10_000;
export const validTax = (n: unknown): n is number =>
  typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 25;

/** Reads saved settings, keeping whatever still makes sense. */
export function parseSettings(text: string | null): PriceSettings {
  let saved: unknown;
  try {
    saved = JSON.parse(text ?? 'null');
  } catch {
    return NO_SETTINGS;
  }
  if (typeof saved !== 'object' || saved === null) return NO_SETTINGS;
  const { prices, owned, taxPercent } = saved as Record<string, unknown>;
  const book = (typeof prices === 'object' && prices !== null ? prices : {}) as Partial<
    Record<Sku, unknown>
  >;
  return {
    prices: Object.fromEntries(
      SKUS.filter((sku) => Object.hasOwn(book, sku) && validPrice(book[sku])).map((sku) => [
        sku,
        book[sku],
      ]),
    ),
    owned: Array.isArray(owned) ? SKUS.filter((sku) => owned.includes(sku)) : [],
    taxPercent: validTax(taxPercent) ? taxPercent : 0,
  };
}

/** The builder's own prices, kept only on this device. */
export function usePrices() {
  const [settings, setSettings] = useState(NO_SETTINGS);
  const [saved, setSaved] = useState(true);

  useLayoutEffect(() => {
    try {
      setSettings(parseSettings(window.localStorage.getItem(KEY)));
    } catch {
      setSaved(false);
    }
  }, []);

  const update = useCallback((next: PriceSettings) => {
    setSettings(next);
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
      setSaved(true);
    } catch {
      setSaved(false);
    }
  }, []);

  /** Ready to hand to takeoff() and costOfChange(). */
  const options = useMemo(
    () => ({
      prices: { ...currentPrices(), ...settings.prices },
      owned: new Set(settings.owned),
      taxRate: settings.taxPercent / 100,
    }),
    [settings],
  );
  return { settings, update, options, saved };
}
