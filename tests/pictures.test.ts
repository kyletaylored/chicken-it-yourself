import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import { colorsFor } from '../src/components/appearance';
import { layout, MODELS } from '../src/engine';

const pictures = Object.values(MODELS).flatMap(({ id, defaults, addOnRun }) => [
  ...['', '-front', '-back', '-inside', '-apart'].map((view) => ({
    id,
    picture: id + view,
    design: defaults,
  })),
  ...(addOnRun
    ? [
        {
          id,
          picture: `${id}-run`,
          design: { ...defaults, run: { kind: 'attached', length: addOnRun.suggested } } as const,
        },
      ]
    : []),
]);

it.each(pictures)('the picture $picture shows the coop as it is now', ({ id, picture, design }) => {
  expect(existsSync(`public/coops/${picture}.webp`)).toBe(true);
  const looks = JSON.stringify([
    layout(design).parts.map(({ name, material, shape }) => [name, material, shape]),
    colorsFor(design.color, id),
  ]);
  // If this fails, the coop has changed: run `npm run build`, then `npm run pictures`.
  expect(createHash('sha256').update(looks).digest('hex').slice(0, 12)).toMatchSnapshot();
});
