/**
 * Takes the site's pictures of the coops, from the same 3D view as the designer.
 * Run `npm run build`, then `npm run pictures`, whenever a coop or the 3D view changes.
 * To take only some, name them: `npm run pictures -- modern-front modern-back`.
 */
import { spawn, spawnSync } from 'node:child_process';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const site = 'http://localhost:4390/chicken-it-yourself/';
const server = spawn(
  process.execPath,
  ['node_modules/astro/bin/astro.mjs', 'preview', '--port', '4390', '--ignore-lock'],
  { stdio: 'ignore' },
);
const FULL_SCREEN = `
  .stage { position: fixed !important; z-index: 99; inset: 0; height: 100vh !important; }
  .stage-tools, .picked { visibility: hidden !important; }`;

const models = [
  'farmhouse',
  'garden',
  'modern',
  'aframe',
  'bantam',
  'cottage',
  'breezeway',
  'homestead',
];
const runs = { farmhouse: 96, garden: 144, modern: 144, cottage: 96, homestead: 192 };
const VIEWS = ['front', 'back', 'inside'];
const all = [
  ...models.map((id) => ({ name: id, query: `?m=${id}`, width: 1280, height: 960, out: 960 })),
  // For each coop's own page.
  ...models.flatMap((id) => [
    ...VIEWS.map((view) => ({
      name: `${id}-${view}`,
      query: `?m=${id}`,
      width: 960,
      height: 720,
      out: 720,
      view,
    })),
    { name: `${id}-apart`, query: `?m=${id}`, width: 960, height: 720, out: 720, apart: '62' },
  ]),
  // For "Help me choose", at the length the designer starts with.
  ...Object.entries(runs).map(([id, length]) => ({
    name: `${id}-run`,
    query: `?m=${id}&run=attached-${length}`,
    width: 1280,
    height: 960,
    out: 960,
  })),
  // The coop stands right of the middle, to leave room for words.
  {
    name: 'hero',
    query: '?m=farmhouse&run=attached-96',
    width: 3200,
    height: 1300,
    crop: { left: 0, top: 0, width: 2400, height: 1300 },
    out: 2400,
  },
  { name: 'apart', query: '?m=farmhouse', width: 1280, height: 1100, out: 1000, apart: '62' },
];
const wanted = process.argv.slice(2);
const pictures = wanted.length ? all.filter(({ name }) => wanted.includes(name)) : all;

async function take(browser, { name, query, width, height, crop, out, apart, view }) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(`${site}design/${query}`);
  await page.waitForSelector('.stage canvas');
  if (apart) {
    await page.getByRole('button', { name: 'Look closer' }).click();
    await page.getByLabel('Pull the coop apart').fill(apart);
  }
  if (view)
    await page
      .locator('.stage-tools')
      .getByRole('button', { name: new RegExp(`^${view}$`, 'i') })
      .click();
  await page.addStyleTag({ content: FULL_SCREEN });
  if (models.includes(name.replace('-run', ''))) {
    // Room around the coop for the hens, whatever shape the picture is cut to.
    await page.waitForTimeout(1000);
    await page.locator('.stage').focus();
    await page.keyboard.press('-');
    await page.evaluate(() => document.activeElement.blur());
  }
  await page.waitForTimeout(5000);
  let image = sharp(await page.screenshot());
  if (crop) image = image.extract(crop);
  await image.resize({ width: out }).webp({ quality: 84 }).toFile(`public/coops/${name}.webp`);
  await page.close();
}

try {
  await new Promise((done) => setTimeout(done, 3000));
  const browser = await chromium.launch();
  // Three at a time, so drawing in software keeps up.
  for (let i = 0; i < pictures.length; i += 3)
    await Promise.all(pictures.slice(i, i + 3).map((p) => take(browser, p)));
  await browser.close();
  // Remember which design the pictures show, so a test can tell when they are out of date.
  if (!wanted.length)
    spawnSync('npx', ['vitest', 'run', '-u', 'tests/pictures.test.ts'], { stdio: 'inherit' });
} finally {
  server.kill();
}
