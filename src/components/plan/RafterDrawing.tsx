import { formatInches, type Part } from '../../engine';
import { flatRafter } from './steps';

/** One rafter lying flat with its lower edge down, and where to cut each notch. */
export default function RafterDrawing({ parts }: { parts: readonly Part[] }) {
  const { flat, notches } = flatRafter(parts);
  const ends = flat.map(([a]) => a);
  const [left, right] = [Math.min(...ends), Math.max(...ends)];
  const deep = Math.max(...flat.map(([, b]) => b));
  /** Sizes and gaps grow with the rafter, so words are as big on every coop's drawing. */
  const unit = (right - left) / 40;
  const marks = notches.flatMap(({ from, to }) => [from, to]);
  const height = deep + (7 + 3 * marks.length) * unit;
  const said = notches.map(
    ({ from, to, level, plumb }) =>
      `from ${formatInches(from)} to ${formatInches(to)}, ${formatInches(level)} level and ${formatInches(plumb)} plumb`,
  );
  return (
    <figure className="step-picture rafter">
      <svg
        viewBox={`${left - unit} ${-deep - 5 * unit} ${right - left + 2 * unit} ${height}`}
        role="img"
        aria-label={`Rafter on its lower edge. Notches, measured from the top end: ${said.join('; ')}.`}
        fontSize={1.3 * unit}
        strokeWidth={0.12 * unit}
      >
        <polygon points={flat.map(([a, b]) => `${a},${-b}`).join(' ')} />
        {marks.map((at, i) => {
          const y = 3 * (i + 1) * unit;
          return (
            <g key={at}>
              <path
                d={`M0 ${y}H${at}M0 ${y - 0.6 * unit}v${1.2 * unit}M${at} ${0.4 * unit}V${y + 0.6 * unit}`}
              />
              <text x={at / 2} y={y - 0.5 * unit}>
                {formatInches(at)}
              </text>
            </g>
          );
        })}
        {notches.map(({ level, plumb }, i) => {
          const [a, b] = flat[3 * i + 2]!;
          // Words by an end stay inside the picture.
          const x = Math.min(Math.max(a, left + 5 * unit), right - 5 * unit);
          return (
            <g key={a}>
              <path d={`M${a} ${-b}V${-deep - unit}`} />
              <text x={x} y={-deep - 3 * unit}>
                {formatInches(level)} level
              </text>
              <text x={x} y={-deep - 1.4 * unit}>
                {formatInches(plumb)} plumb
              </text>
            </g>
          );
        })}
        <text x={(left + right) / 2 - 8 * unit} y={-deep / 2 + 0.45 * unit}>
          Top end
        </text>
      </svg>
    </figure>
  );
}
