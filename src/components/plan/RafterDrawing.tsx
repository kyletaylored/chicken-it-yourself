import { formatInches, type Part } from '../../engine';
import { rafterNotch } from './steps';

/** One rafter lying flat with its lower edge down, and where to cut the notch. */
export default function RafterDrawing({ parts }: { parts: readonly Part[] }) {
  const { from, to, level, plumb } = rafterNotch(parts);
  const rafter = parts.find((p) => p.name === 'Rafter')!;
  const outline = rafter.shape.profile;
  const [ridge, heel] = [outline[0]!, outline[3]!];
  const run = Math.hypot(heel[0] - ridge[0], heel[1] - ridge[1]);
  const [cos, sin] = [(heel[0] - ridge[0]) / run, (heel[1] - ridge[1]) / run];
  const flat = outline.map(([x, z]) => {
    const [a, b] = [x - ridge[0], z - ridge[1]];
    return [a * cos + b * sin, Math.abs(a * sin - b * cos)] as const;
  });
  const long = Math.max(...flat.map(([a]) => a));
  const short = Math.min(...flat.map(([a]) => a));
  const corner = flat[2]!;
  const measure = (at: number, y: number) => (
    <g key={at}>
      <path d={`M0 ${y}H${at}M0 ${y - 0.6}v1.2M${at} 0.4V${y + 0.6}`} />
      <text x={at / 2} y={y - 0.5}>
        {formatInches(at)}
      </text>
    </g>
  );
  return (
    <figure className="step-picture rafter">
      <svg
        viewBox={`${short - 1} -9 ${long - short + 2} 18`}
        role="img"
        aria-label={`Rafter on its lower edge. The notch runs from ${formatInches(from)} to ${formatInches(to)} from the ridge end. Its long side is ${formatInches(level)} and its short side ${formatInches(plumb)}.`}
      >
        <polygon points={flat.map(([a, b]) => `${a},${-b}`).join(' ')} />
        {measure(from, 3)}
        {measure(to, 6)}
        <path d={`M${corner[0]} ${-corner[1]}V-5`} />
        <text x={corner[0]} y={-7}>
          {formatInches(level)} level
        </text>
        <text x={corner[0]} y={-5.4}>
          {formatInches(plumb)} plumb
        </text>
        <text x={5} y={-1.2}>
          Ridge end
        </text>
      </svg>
    </figure>
  );
}
