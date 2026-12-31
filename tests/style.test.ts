import { globSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync('src/styles/tokens.css', 'utf8');
const tokens = Object.fromEntries(
  [...css.matchAll(/--([\w-]+): (#[0-9a-f]{6});/g)].map(([, name, value]) => [name!, value!]),
);

const light = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [light(tokens[a]!), light(tokens[b]!)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
};

describe('style guide', () => {
  it.each([
    ['ink', ['white', 'meadow', 'shell', 'yolk', 'yolk-deep', 'caution-soft', 'alert-soft']],
    ['muted', ['white', 'meadow', 'shell']],
    ['pine', ['white', 'meadow', 'shell']],
    ['on-pine', ['pine', 'pine-deep', 'alert']],
    ['on-pine-muted', ['pine', 'pine-deep']],
    ['yolk', ['pine']],
  ])('%s is easy to read on every background it is used on', (text, backgrounds) => {
    for (const background of backgrounds)
      expect(contrast(text, background), background).toBeGreaterThanOrEqual(4.5);
  });

  it('keeps the edges of controls visible', () => {
    for (const edge of ['line-strong', 'focus'])
      for (const background of ['white', 'meadow'])
        expect(contrast(edge, background), `${edge} on ${background}`).toBeGreaterThanOrEqual(3);
  });

  it('keeps colors out of page styles, except pictures of materials', () => {
    const loose = globSync('src/{pages,layouts,components}/**/*.{astro,css}').flatMap((file) =>
      readFileSync(file, 'utf8')
        .split('\n')
        .filter(
          (line) => /#[0-9a-f]{6}\b/i.test(line) && !/gradient|fill:|background: #/.test(line),
        )
        .map((line) => `${file}: ${line.trim()}`),
    );
    expect(loose).toEqual([]);
  });
});
