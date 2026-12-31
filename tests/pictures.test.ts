import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import { colorsFor } from '../src/components/appearance';
import { layout, MODELS } from '../src/engine';

it.each(Object.values(MODELS))('the picture of the $name shows it as it is now', (model) => {
  const { id, defaults } = model;
  expect(existsSync(`public/coops/${id}.webp`)).toBe(true);
  const looks = JSON.stringify([
    layout(defaults).parts.map(({ name, material, shape }) => [name, material, shape]),
    colorsFor(defaults.color, id),
  ]);
  // If this fails, the coop has changed: run `npm run build`, then `npm run pictures`.
  expect(createHash('sha256').update(looks).digest('hex').slice(0, 12)).toMatchSnapshot();
});
