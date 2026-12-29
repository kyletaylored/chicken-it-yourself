import { formatFeet, type Layout } from '../engine';
import { INK } from './appearance';
import CoopDrawing from './CoopDrawing';
import { doorsFacing, isRaised, measure, nestSpan, rowsAlong } from './dimensions';
import { elevation, type View } from './elevation';

interface Props {
  layout: Layout;
  view: View;
  label: string;
}

/** Where everything goes on a drawing. Text is the same size on every side of a coop. */
export function arrange(layout: Layout, view: View) {
  const m = measure(layout);
  const front = elevation(layout.parts, 'front').frame;
  const { frame, mirror } = elevation(layout.parts, view);
  const axis: 0 | 1 = view === 'front' || view === 'back' ? 0 : 1;
  // As large as the shortest height, a floor about 2 ft 9 in up, leaves room for.
  const text = Math.min(5.6, 0.024 * (front.width + elevation(layout.parts, 'left').frame.width));
  const gap = text * 1.9;

  const rowsOf = (along: 0 | 1) => {
    const nests = nestSpan(layout, m, along);
    return [...rowsAlong(m, along), ...(nests ? [[nests]] : [])];
  };
  const rows = rowsOf(axis);
  // A low run gets its height on the side it stands on.
  const lowRun = m.run && m.run.max[2] < m.coop.max[2] ? m.run : undefined;
  const heights: (readonly [number, number])[][] = [[[0, m.top]]];
  if (isRaised(m)) {
    heights.unshift([
      [0, m.floor],
      [m.floor, m.top],
    ]);
  }

  const x = frame.x - (heights.length + 0.6) * gap;
  const y = frame.y - 1.7 * gap;
  const width = frame.x + frame.width + (lowRun ? 1.6 : 0.3) * gap - x;
  // Every side gets the same height, so drawings next to each other line up.
  const most = Math.max(rowsOf(0).length, rowsOf(1).length);
  const height = frame.y + frame.height + (most + 0.3) * gap - y;
  const area = { x, y, width, height };
  return { ...m, frame, mirror, axis, text, gap, rows, heights, lowRun, area };
}

/** Flat drawing of one side with its main sizes written on and around it. */
export default function SizedDrawing({ layout, view, label }: Props) {
  const d = arrange(layout, view);
  const { frame, mirror, axis, text, gap, roof, area } = d;
  const bottom = frame.y + frame.height;
  const right = frame.x + frame.width;

  /** Text wider than what it measures starts at the outer edge and runs under the coop. */
  const along = (x0: number, x1: number) => {
    if (x1 - x0 > text * 6) return { x: (x0 + x1) / 2 };
    return x1 > frame.x + frame.width / 2
      ? { x: x1, style: { textAnchor: 'end' as const } }
      : { x: x0, style: { textAnchor: 'start' as const } };
  };
  const flat = (a: number, b: number, y: number, from: number) => {
    const x0 = Math.min(a * mirror, b * mirror);
    const x1 = Math.max(a * mirror, b * mirror);
    return (
      <g key={`${x0},${x1},${y}`}>
        <path d={`M${x0} ${y}H${x1}M${x0} ${from}V${y}M${x1} ${from}V${y}`} />
        <text {...along(x0, x1)} y={y - text * 0.35}>
          {formatFeet(x1 - x0)}
        </text>
      </g>
    );
  };
  const upright = (z0: number, z1: number, x: number, from: number) => (
    <g key={`${z0},${z1},${x}`}>
      <path d={`M${x} ${-z0}V${-z1}M${from} ${-z0}H${x}M${from} ${-z1}H${x}`} />
      <text transform={`translate(${x - text * 0.35} ${-(z0 + z1) / 2}) rotate(-90)`}>
        {formatFeet(z1 - z0)}
      </text>
    </g>
  );

  return (
    <CoopDrawing
      layout={layout}
      view={view}
      label={label}
      viewBox={`${area.x} ${area.y} ${area.width} ${area.height}`}
    >
      <g className="sizes" strokeWidth={text / 14} stroke={INK} fill="none" fontSize={text}>
        {d.rows.flatMap((row, i) => row.map(([a, b]) => flat(a, b, bottom + (i + 1) * gap, 0)))}
        {flat(roof.min[axis], roof.max[axis], frame.y - gap * 0.4, -roof.max[2])}
        {d.heights.flatMap((column, i) =>
          column.map(([z0, z1]) => upright(z0, z1, frame.x - (i + 0.5) * gap, frame.x)),
        )}
        {d.lowRun && upright(0, d.lowRun.max[2], right + gap * 1.3, right)}
        {doorsFacing(layout, view).map(({ min, max }) => {
          const x = ((min[axis] + max[axis]) / 2) * mirror;
          return (
            <text key={x} y={-(min[2] + max[2]) / 2} fontSize={text * 0.85}>
              <tspan x={x}>{formatFeet(max[axis] - min[axis])}</tspan>
              <tspan x={x} dy="1.15em">
                x {formatFeet(max[2] - min[2])}
              </tspan>
            </text>
          );
        })}
      </g>
    </CoopDrawing>
  );
}
