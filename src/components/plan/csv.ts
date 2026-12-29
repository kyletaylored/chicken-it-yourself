import { CONTINGENCY, estimate, PRICE_BOOK, type Takeoff } from '../../engine';

const cell = (value: string | number) => {
  const text = String(value);
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

/** The shopping list as a spreadsheet file. */
export function shoppingCsv({ items, subtotal }: Takeoff, taxRate: number): string {
  const total = estimate(subtotal, taxRate);
  const extra = estimate(subtotal);
  const rows: (string | number)[][] = [
    ['Section', 'Item', 'Quantity', 'Unit price', 'Total', 'Already have it'],
    ...items.map(({ sku, qty, unitPrice, total: line, owned }) => [
      PRICE_BOOK[sku].aisle,
      PRICE_BOOK[sku].name,
      qty,
      unitPrice.toFixed(2),
      line.toFixed(2),
      owned ? 'yes' : '',
    ]),
    ['', 'Materials', '', '', subtotal.toFixed(2), ''],
    [
      '',
      `Extra for mistakes and price changes (${CONTINGENCY * 100}%)`,
      '',
      '',
      (extra - subtotal).toFixed(2),
      '',
    ],
    ['', 'Sales tax', '', '', (total - extra).toFixed(2), ''],
    ['', 'Rough estimate', '', '', total.toFixed(2), ''],
  ];
  return rows.map((row) => row.map(cell).join(',')).join('\r\n') + '\r\n';
}
