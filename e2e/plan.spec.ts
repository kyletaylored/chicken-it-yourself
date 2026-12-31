import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { noOverflow, openPlan, watchErrors } from './helpers';

// An address from before roof shapes were added, which still has to work.
const CUSTOM = '?v=1&m=cottage&r=shingle&f=bare&w=shutter-18x23-4&n=2&run=none&c=slate-blue';

test('shows the plan for the design in the address', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto(`plan/${CUSTOM}`);
  const summary = page.getByRole('region', { name: 'Summary' });
  await expect(summary).toContainText('Slanted, asphalt shingles');
  await expect(summary).toContainText('Slate blue');
  await expect(
    page.getByRole('region', { name: 'Sizes' }).getByRole('img', { name: 'Front of the Cottage' }),
  ).toContainText(`2' 11-3/8"`);
  await expect(page.getByRole('region', { name: 'Cut list' })).toContainText('Fly rafter');
  await expect(page.getByRole('region', { name: 'Keeping rain out' })).toContainText(
    'two layers of underlayment',
  );
  await expect(page.getByRole('link', { name: 'Change the design' })).toHaveAttribute(
    'href',
    `/chicken-it-yourself/design/${CUSTOM.replace('&f=', '&s=slant&f=')}`,
  );
  await noOverflow(page);
  expect(errors).toEqual([]);
});

test('an old link with a PVC roof opens with metal, and says so', async ({ page }) => {
  await page.goto('plan/?v=1&m=cottage&r=pvc&f=bare');
  await expect(page.getByRole('region', { name: 'Summary' })).toContainText(
    'Slanted, corrugated metal',
  );
  await expect(page.locator('.notice')).toBeVisible();
  await expect(page.getByRole('region', { name: 'Keeping rain out' })).toContainText('side trim');
});

test('fits the biggest plan on a phone', async ({ page }) => {
  await page.goto('plan/?m=homestead&n=4&w=shutter-18x23-6&run=attached-192');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('The Homestead: your plan');
  await expect(page).toHaveTitle(/^Homestead coop plan/);
  await noOverflow(page);
});

test('remembers the builder’s prices, and resets them', async ({ page }) => {
  await openPlan(page);
  const shopping = page.getByRole('region', { name: 'Shopping list' });
  const total = shopping.locator('.grand td');
  await expect(total).toHaveText('$1,384.94');
  await shopping.getByLabel('Price of 2x4x8 stud').fill('5');
  await expect(total).toHaveText('$1,401.44');
  await shopping.getByLabel('Already have: Exterior caulk').check();
  await expect(total).toHaveText('$1,386.04');
  await shopping.getByLabel('Sales tax, percent').fill('8.25');
  await expect(total).toHaveText('$1,500.39');

  await page.reload();
  await expect(total).toHaveText('$1,500.39');
  await page.goto('design/');
  await expect(page.locator('.total')).toHaveText('About $1,500');
  await openPlan(page);
  await page.getByRole('button', { name: 'Reset my prices' }).click();
  await expect(total).toHaveText('$1,384.94');
});

test('emptying a price brings ours back', async ({ page }) => {
  await openPlan(page);
  const price = page.getByLabel('Price of 2x4x8 stud');
  await price.fill('9.5');
  await price.fill('');
  await price.blur();
  await expect(price).toHaveValue('4.40');
});

test('downloads the shopping list', async ({ page }) => {
  await openPlan(page);
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: /spreadsheet/ }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('coop-shopping-list.csv');
  expect(await readFile(await file.path(), 'utf8')).toContain('Lumber,2x4x8 stud,25,4.40,110.00,');
});

test('A4: prints without navigation or cut-off tables', async ({ page }) => {
  await page.goto(`plan/${CUSTOM}`);
  await expect(page.getByRole('region', { name: 'Summary' })).toContainText('Slate blue');
  await page.emulateMedia({ media: 'print' });
  // Letter paper less the margins, at 96 dots to the inch.
  await page.setViewportSize({ width: 710, height: 950 });
  await expect(page.getByRole('link', { name: 'Chicken It Yourself' })).toBeHidden();
  await expect(page.getByRole('button')).toHaveCount(0);
  await expect(page.getByText(/This design: http/)).toBeVisible();
  await expect(page.getByText("Please don't build from this yet.")).toBeVisible();
  await noOverflow(page);
  const cutOff = await page
    .locator('table, .bar-drawing span')
    .evaluateAll((all) => all.filter((e) => e.scrollWidth > e.clientWidth + 1).length);
  expect(cutOff).toBe(0);
  const splits = await page
    .locator('tbody tr, figure')
    .evaluateAll((all) => all.filter((e) => getComputedStyle(e).breakInside !== 'avoid').length);
  expect(splits).toBe(0);
});

test('A2: shows build steps with pictures that follow the design', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('plan/?v=1&m=farmhouse');
  const steps = page.getByRole('region', { name: 'Build steps' });
  await expect(steps.getByRole('heading', { level: 3 })).toHaveCount(14);
  await expect(steps.locator('.step-picture img')).toHaveCount(13, { timeout: 30_000 });
  await expect(steps).toContainText('Save what is left over');
  await noOverflow(page);
  await page.goto('plan/?v=1&m=farmhouse&r=shingle&run=attached-96');
  await expect(steps.getByRole('heading', { level: 3 })).toHaveCount(16);
  await expect(steps).toContainText('Save enough shingles');
  await expect(steps).toContainText('Close in the run');
  expect(errors).toEqual([]);
});

test('without 3D, build steps use flat drawings', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto('plan/?v=1&m=farmhouse');
  const steps = page.getByRole('region', { name: 'Build steps' });
  await expect(steps.getByRole('img')).toHaveCount(14);
  await expect(steps.locator('img')).toHaveCount(0);
});

test('a coop without steps says so', async ({ page }) => {
  await page.goto('plan/?v=1&m=garden');
  await expect(page.getByRole('region', { name: 'Build steps' })).toContainText(
    'Only the Farmhouse has them so far.',
  );
});
