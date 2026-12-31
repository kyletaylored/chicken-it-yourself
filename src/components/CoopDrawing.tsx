import type { ReactNode } from 'react';
import type { Layout } from '../engine';
import { colorsFor, finishOf, INK } from './appearance';
import { elevation, type View } from './elevation';

interface Props {
  layout: Layout;
  view: View;
  label: string;
  /** Replaces the area shown, to make room for what is drawn on top. */
  viewBox?: string;
  /** Drawn pale, behind what matters. */
  pale?: ReadonlySet<string>;
  children?: ReactNode;
}

/** Flat drawing of a coop. Needs no JavaScript, so it also stands in when 3D is unavailable. */
export default function CoopDrawing({ layout, view, label, viewBox, pale, children }: Props) {
  const { outlines, viewBox: whole } = elevation(layout.parts, view);
  const colors = colorsFor(layout.design.color, layout.design.model);
  return (
    <svg
      viewBox={viewBox ?? whole}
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
            {...(pale?.has(id) ? { opacity: 0.25 } : {})}
            {...(finish === 'mesh' ? { fillOpacity: 0.35 } : {})}
          />
        );
      })}
      {children}
    </svg>
  );
}
