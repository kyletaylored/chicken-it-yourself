/** Line icons on a 24 by 24 grid, drawn with the text color. */
const PATHS = {
  coop: 'M3 11 12 4l9 7M5 10v10h14V10M10 20v-6h4v6',
  run: 'M3 20V8l4-3h14v15M3 12h18M3 16h18M9 5v15M15 5v15M3 20h18',
  roof: 'M2 13 12 5l10 8M5 14l7-5.6L19 14M7 18l5-4 5 4',
  windows: 'M5 4h14v16H5zM12 4v16M5 12h14',
  inside: 'M3 18h18M5 18c0-5 3-7 7-7s7 2 7 7M9 9.5a3 3.6 0 0 1 6 0',
  color: 'M5 4h14v6H5zM12 10v4M10 14h4v6h-4z',
  budget:
    'M12 3v18M16.5 7.5C16 6 14.3 5.5 12 5.5c-5.5 0-5.5 6 0 6.5 6 .5 6 6.5 0 6.5-2.6 0-4.4-.9-5-2.5',
  undo: 'M9 5 4 10l5 5M4 10h10a5.5 5.5 0 0 1 0 11h-3',
  redo: 'm15 5 5 5-5 5M20 10H10a5.5 5.5 0 0 0 0 11h3',
  left: 'M20 12a8 8 0 1 1-2.5-5.8M20 3v4.5h-4.5',
  right: 'M4 12a8 8 0 1 0 2.5-5.8M4 3v4.5h4.5',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  check: 'm5 12.5 4.5 4.5L19 7.5',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  link: 'M10 14a4 4 0 0 0 6 0l3.5-3.5a4 4 0 0 0-6-6L12 6M14 10a4 4 0 0 0-6 0l-3.5 3.5a4 4 0 0 0 6 6L12 18',
  sizes: 'M3 8h18v8H3zM7 8v3M11 8v4M15 8v3M19 8v4',
  door: 'M6 20V4h8v16M14 6l5 2v14l-5-2M3 20h11M16.5 14v1',
} as const;
export type IconName = keyof typeof PATHS;

export default function Icon({ name }: { name: IconName }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
