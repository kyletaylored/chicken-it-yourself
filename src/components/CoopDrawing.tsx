import type { Layout } from '../engine';
import { colorsFor, finishOf, INK } from './appearance';
import { elevation, type View } from './elevation';

interface Props {
  layout: Layout;
  view: View;
  label: string;
}

/** Flat drawing of a coop. Needs no JavaScript, so it also stands in when 3D is unavailable. */
export default function CoopDrawing({ layout, view, label }: Props) {
  const { outlines, viewBox } = elevation(layout.parts, view);
  const colors = colorsFor(layout.design.color);
  return (
    <svg
      viewBox={viewBox}
      role="img"
      aria-label={label}
      stroke={INK}
      strokeWidth={0.35}
      strokeLinejoin="round"
      fillRule="evenodd"
      style={{ display: 'block', width: '100%', height: '100%' }}
    >
      {outlines.map(({ id, part, path }) => {
        const finish = finishOf(part);
        return (
          <path
            key={id}
            d={path}
            fill={colors[finish]}
            {...(finish === 'mesh' ? { fillOpacity: 0.35 } : {})}
          />
        );
      })}
    </svg>
  );
}
