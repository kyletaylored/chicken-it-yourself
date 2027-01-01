import {
  formatInches,
  formatSize,
  MATERIAL_NAMES,
  PRICE_BOOK,
  SHEET,
  type Board,
  type Sheet,
  type Sku,
  type Takeoff,
} from '../../engine';
import { plural } from '../text';

/** Offcuts shorter than this are scrap, not worth a label. */
const WORTH_KEEPING = 6;

export function CutList({ cuts, pieces }: Takeoff) {
  const lines = [
    ...cuts.map(({ length, material, ...c }) => ({
      ...c,
      material,
      size: material === 'T111-19/32' ? formatSize([SHEET[1], length]) : formatInches(length),
    })),
    ...pieces.map(({ size, cutOut, ...p }) => ({
      ...p,
      size: formatSize(size),
      note: cutOut ? 'the piece you cut out of the siding' : undefined,
    })),
  ];
  const groups = new Map<(typeof lines)[number]['material'], typeof lines>();
  for (const line of lines) groups.set(line.material, [...(groups.get(line.material) ?? []), line]);
  return (
    <section aria-labelledby="cuts">
      <h2 id="cuts">Cut list</h2>
      <p>
        Write the label on each piece as you cut it. Lengths are finished sizes, measured at the
        longest point. Cut hardware cloth to fit once the walls are up.
      </p>
      <table className="cuts">
        <thead>
          <tr>
            <th scope="col">Label</th>
            <th scope="col">Piece</th>
            <th scope="col" className="number">
              Qty
            </th>
            <th scope="col" className="number">
              Size
            </th>
          </tr>
        </thead>
        {[...groups].map(([material, group]) => (
          <tbody key={material}>
            <tr className="group">
              <th scope="rowgroup" colSpan={4}>
                {MATERIAL_NAMES[material]}
              </th>
            </tr>
            {group.map(({ label, name, note, qty, size }) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                <td>
                  {name}
                  {note && <small>{note}</small>}
                </td>
                <td className="number">{qty}</td>
                <td className="number">{size}</td>
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </section>
  );
}

/** Boards or sheets cut the same way are drawn once. */
function alike<T>(items: readonly T[], key: (item: T) => string): { item: T; count: number }[] {
  const seen = new Map<string, { item: T; count: number }>();
  for (const item of items) {
    const match = seen.get(key(item));
    if (match) match.count += 1;
    else seen.set(key(item), { item, count: 1 });
  }
  return [...seen.values()];
}

const howMany = (count: number) => (count === 1 ? '' : `, ${count} cut this way`);

/** With `tick`, there is a box to tick for every board and sheet. */
export function CuttingDiagrams({ boards, sheets, tick }: Takeoff & { tick?: boolean }) {
  const longest = Math.max(...boards.map((b) => b.length));
  return (
    <section aria-labelledby="diagrams">
      <h2 id="diagrams">Cutting diagrams</h2>
      <p>
        One way to get every piece from the boards on your list. Each saw cut is allowed 1/8 in.
        Before you cut a board, check that it's straight and full length.
      </p>
      {alike(boards, (b) => `${b.sku} ${b.cuts.map((c) => c.label).join(' ')}`).map(
        ({ item, count }, i) => (
          <BoardDiagram key={i} board={item} count={count} scale={longest} tick={tick} />
        ),
      )}
      <div className="sheets">
        {alike(sheets, (s) =>
          JSON.stringify([s.sku, s.pieces.map((p) => [p.piece.label, p.along, p.across])]),
        ).map(({ item, count }, i) => (
          <SheetDiagram key={i} sheet={item} count={count} tick={tick} />
        ))}
      </div>
    </section>
  );
}

interface Drawn {
  count: number;
  tick?: boolean | undefined;
}

function Caption({ sku, count, tick }: Drawn & { sku: Sku }) {
  return (
    <figcaption>
      {PRICE_BOOK[sku].name}
      {howMany(count)}
      {tick && (
        <span className="boxes" aria-hidden="true">
          {Array.from({ length: count }, (_, i) => (
            <i key={i} className="box" />
          ))}
        </span>
      )}
    </figcaption>
  );
}

function BoardDiagram({ board, scale, ...drawn }: Drawn & { board: Board; scale: number }) {
  const { sku, length, cuts, offcut } = board;
  const siding = sku === 'T111-19/32';
  const left = offcut >= WORTH_KEEPING ? `, ${formatInches(offcut)} left over` : '';
  const label = `${cuts.map((c) => `${c.label} ${formatInches(c.length)}`).join(', ')}${left}`;
  return (
    <figure className="board">
      <Caption sku={sku} {...drawn} />
      <div
        className={siding ? 'bar-drawing siding' : 'bar-drawing'}
        role="img"
        aria-label={label}
        style={{ width: `${(length / scale) * 100}%` }}
      >
        {cuts.map((cut, i) => (
          <span key={i} style={{ flexBasis: `${(cut.length / length) * 100}%` }}>
            <b>{cut.label}</b> {cut.length >= 18 && formatInches(cut.length)}
          </span>
        ))}
        {offcut > 0.25 && (
          <span className="offcut" style={{ flexBasis: `${(offcut / length) * 100}%` }}>
            {offcut >= 18 && `${formatInches(offcut)} left`}
          </span>
        )}
      </div>
    </figure>
  );
}

function SheetDiagram({ sheet, ...drawn }: Drawn & { sheet: Sheet }) {
  const [w, h] = SHEET;
  const label = sheet.pieces
    .map(({ piece, size }) => `${piece.label} ${formatSize(size)}`)
    .join(', ');
  return (
    <figure className="sheet">
      <Caption sku={sheet.sku} {...drawn} />
      <svg viewBox={`-0.5 -0.5 ${w + 1} ${h + 1}`} role="img" aria-label={label}>
        <rect className="whole" width={w} height={h} />
        {sheet.pieces.map(({ piece, along, across, size: [a, c] }) => {
          // Tall, narrow pieces get their text turned to fit.
          const turn = c > a && a < 20 ? ' rotate(-90)' : '';
          const middle = `translate(${along + a / 2} ${across + c / 2})${turn}`;
          return (
            <g key={piece.partId}>
              <rect x={along} y={across} width={a} height={c} />
              <text transform={middle} textAnchor="middle" y={-0.4}>
                {piece.label}
              </text>
              <text transform={middle} textAnchor="middle" y={3} className="size">
                {formatSize([a, c]).replace(' in', '')}
              </text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}

export const cutSummary = ({ boards, sheets, cuts }: Takeoff) =>
  `${plural(
    cuts.reduce((n, c) => n + c.qty, 0),
    'piece',
  )} from ${plural(boards.length + sheets.length, 'board and sheet', 'boards and sheets')}`;
