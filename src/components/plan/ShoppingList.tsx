import { useState } from 'react';
import {
  CONTINGENCY,
  currentPrices,
  estimate,
  PRICE_BOOK,
  type Aisle,
  type ShoppingLine,
  type Sku,
  type Takeoff,
} from '../../engine';
import { dollars } from '../text';
import { NO_SETTINGS, validPrice, validTax, type PriceSettings } from '../usePrices';
import { shoppingCsv } from './csv';

const BOOK = currentPrices();

interface Props {
  plan: Takeoff;
  settings: PriceSettings;
  saved: boolean;
  onChange(settings: PriceSettings): void;
}

export default function ShoppingList({ plan, settings, saved, onChange }: Props) {
  const taxRate = settings.taxPercent / 100;
  const withExtra = estimate(plan.subtotal);
  const total = estimate(plan.subtotal, taxRate);
  const aisles = new Map<Aisle, ShoppingLine[]>();
  for (const line of plan.items) {
    const { aisle } = PRICE_BOOK[line.sku];
    aisles.set(aisle, [...(aisles.get(aisle) ?? []), line]);
  }

  const setPrice = (sku: Sku, price: number | undefined) => {
    const { [sku]: _, ...prices } = settings.prices;
    onChange({
      ...settings,
      prices: price === undefined || price === BOOK[sku] ? prices : { ...prices, [sku]: price },
    });
  };
  const setOwned = (sku: Sku, owned: boolean) =>
    onChange({
      ...settings,
      owned: owned ? [...settings.owned, sku] : settings.owned.filter((s) => s !== sku),
    });

  const download = () => {
    const url = URL.createObjectURL(
      new Blob([shoppingCsv(plan, taxRate)], { type: 'text/csv;charset=utf-8' }),
    );
    const link = document.createElement('a');
    link.href = url;
    link.download = 'coop-shopping-list.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const changed =
    settings.owned.length > 0 || settings.taxPercent > 0 || Object.keys(settings.prices).length > 0;

  return (
    <section aria-labelledby="shopping">
      <h2 id="shopping">Shopping list</h2>
      <p className="no-print">
        Tick anything you already have, and type over any price.{' '}
        {saved
          ? 'We save your changes on this device only.'
          : "Your browser won't let us save changes, so they'll be gone when you close this page."}
      </p>
      <p>
        Prices marked <em>guess</em> are placeholders we haven't checked at a store.
      </p>
      <table className="shopping">
        <thead>
          <tr>
            <th scope="col">Have it</th>
            <th scope="col">Item</th>
            <th scope="col" className="number">
              Qty
            </th>
            <th scope="col" className="number">
              Price each
            </th>
            <th scope="col" className="number">
              Total
            </th>
          </tr>
        </thead>
        {[...aisles].map(([aisle, lines]) => (
          <tbody key={aisle}>
            <tr className="group">
              <th scope="rowgroup" colSpan={5}>
                {aisle}
              </th>
            </tr>
            {lines.map(({ sku, qty, unitPrice, owned, total: line }) => {
              const { name, basis } = PRICE_BOOK[sku];
              const mine = settings.prices[sku] !== undefined;
              return (
                <tr key={sku} className={owned ? 'owned' : ''}>
                  <td>
                    <label className="tick">
                      <input
                        type="checkbox"
                        aria-label={`Already have: ${name}`}
                        checked={owned}
                        onChange={(e) => setOwned(sku, e.target.checked)}
                      />
                    </label>
                  </td>
                  <td>{name}</td>
                  <td className="number">{qty}</td>
                  <td className="number">
                    <NumberInput
                      label={`Price of ${name}`}
                      value={unitPrice}
                      digits={2}
                      valid={validPrice}
                      onChange={(price) => setPrice(sku, price)}
                    />
                    {(mine || basis === 'assumed') && (
                      <small>
                        <em>{mine ? 'yours' : 'guess'}</em>
                      </small>
                    )}
                  </td>
                  <td className="number">{owned ? 'have it' : dollars(line)}</td>
                </tr>
              );
            })}
          </tbody>
        ))}
        <tbody className="totals">
          <tr>
            <th scope="row" colSpan={4}>
              Materials
            </th>
            <td className="number">{dollars(plan.subtotal)}</td>
          </tr>
          <tr>
            <th scope="row" colSpan={4}>
              {CONTINGENCY * 100}% extra for mistakes and price changes
            </th>
            <td className="number">{dollars(withExtra - plan.subtotal)}</td>
          </tr>
          <tr>
            <th scope="row" colSpan={4}>
              <span className="tax">
                Sales tax, %
                <NumberInput
                  label="Sales tax, percent"
                  value={settings.taxPercent}
                  valid={validTax}
                  onChange={(tax) => onChange({ ...settings, taxPercent: tax ?? 0 })}
                />
              </span>
            </th>
            <td className="number">{dollars(total - withExtra)}</td>
          </tr>
          <tr className="grand">
            <th scope="row" colSpan={4}>
              Rough estimate, materials only
            </th>
            <td className="number">{dollars(total)}</td>
          </tr>
        </tbody>
      </table>
      <p className="actions no-print">
        <button type="button" onClick={download}>
          Download as a spreadsheet (CSV)
        </button>
        {changed && (
          <button type="button" onClick={() => onChange(NO_SETTINGS)}>
            Reset my prices
          </button>
        )}
      </p>
    </section>
  );
}

interface NumberInputProps {
  label: string;
  value: number;
  digits?: number;
  valid(n: number): boolean;
  /** Called with undefined when the box is emptied. */
  onChange(value: number | undefined): void;
}

/** Keeps what is being typed until it makes a usable number; tidies up on leaving the box. */
function NumberInput({ label, value, digits, valid, onChange }: NumberInputProps) {
  const [typing, setTyping] = useState<string>();
  return (
    <input
      type="number"
      inputMode="decimal"
      min={0}
      step="any"
      aria-label={label}
      value={typing ?? (digits === undefined ? value : value.toFixed(digits))}
      onChange={(e) => {
        const text = e.target.value;
        setTyping(text);
        if (text === '') onChange(undefined);
        else if (valid(Number(text))) onChange(Number(text));
      }}
      onBlur={() => setTyping(undefined)}
    />
  );
}
