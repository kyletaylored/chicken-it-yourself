import { expect, test } from '@playwright/test';
import { canvas, changesPicture, choose, noOverflow, openDesign } from './helpers';

test('shows a part picked from the list', async ({ page }) => {
  const errors = await openDesign(page);
  await page.getByRole('button', { name: 'Look closer' }).click();
  await changesPicture(page, () => page.getByRole('button', { name: /^Back stud/ }).click());
  const picked = page.locator('.picked');
  await expect(picked).toHaveText(/Back stud: 2x4, cut to 35-9\/16 in\. The coop has 5\./);
  await picked.getByRole('button', { name: 'Clear' }).click();
  await expect(picked).toBeEmpty();
  expect(errors).toEqual([]);
});

test('shows a part picked by clicking the coop', async ({ page }) => {
  await openDesign(page);
  await page.getByRole('button', { name: 'Look closer' }).click();
  await page.getByRole('button', { name: 'Front', exact: true }).click();
  await page.waitForTimeout(1500); // The camera glides into place.
  const box = (await canvas(page).boundingBox())!;
  await canvas(page).click({ position: { x: box.width / 2, y: box.height / 2 } });
  await expect(page.locator('.picked')).toContainText('The coop has');
  await page.getByRole('button', { name: 'Look closer' }).click();
  const inList = await page.locator('.inspect ul').evaluate((ul) => {
    const row = ul.querySelector('[aria-pressed="true"]')!.getBoundingClientRect();
    const list = ul.getBoundingClientRect();
    return row.top >= list.top - 1 && row.bottom <= list.bottom + 1;
  });
  expect(inList).toBe(true);
});

test('layers, views and pulling apart change the picture', async ({ page }) => {
  const errors = await openDesign(page);
  await page.getByRole('button', { name: 'Look closer' }).click();
  await changesPicture(page, () => page.getByLabel('Siding and trim').uncheck());
  await changesPicture(page, () => page.getByRole('button', { name: 'Inside' }).click());
  await changesPicture(page, () => page.getByLabel('Pull the coop apart').fill('100'));
  await changesPicture(page, () => page.getByLabel('Person, 5 ft 8 in').check());
  await changesPicture(page, () => page.getByRole('button', { name: 'Reset the view' }).click());
  await expect(page.getByLabel('Siding and trim')).toBeChecked();
  expect(errors).toEqual([]);
});

test('writes sizes on the coop, and takes them off again', async ({ page }) => {
  const errors = await openDesign(page);
  const sizes = page.getByRole('button', { name: 'Sizes' });
  await changesPicture(page, () => sizes.click());
  await expect(page.locator('.stage .size')).toHaveText([`8'`, `4'`, `2' 11-3/8"`, /^7' /]);
  await page.getByRole('button', { name: 'Look closer' }).click();
  await page.getByLabel('Pull the coop apart').fill('50');
  await expect(page.locator('.stage .size')).toHaveCount(0);
  await page.getByLabel('Pull the coop apart').fill('0');
  await sizes.click();
  await expect(page.locator('.stage .size')).toHaveCount(0);
  expect(errors).toEqual([]);
});

for (const query of [
  '?m=bantam',
  '?m=breezeway',
  '?m=homestead&run=detached-192',
  '?s=gable&r=shingle&run=attached-96',
])
  test(`draws ${query} from every side`, async ({ page }) => {
    const errors = await openDesign(page, query);
    for (const view of ['Front', 'Back', 'Top', 'Inside'])
      await changesPicture(page, () =>
        page.getByRole('button', { name: view, exact: true }).click(),
      );
    expect(errors).toEqual([]);
  });

test('turns from the keyboard', async ({ page }) => {
  await openDesign(page);
  await page.locator('.stage').focus();
  await changesPicture(page, () => page.keyboard.press('ArrowRight'));
});

test('works without 3D', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto('design/');
  await expect(page.getByText("Your browser can't show the 3D view")).toBeVisible();
  await expect(page.getByRole('img', { name: /Drawing of the Cottage in barn red/ })).toBeVisible();
  await choose(page, 'Roof', /Asphalt shingles/);
  await expect(page.locator('.total')).toHaveText('About $1,540');
  await page.getByRole('button', { name: 'Look closer' }).click();
  await page.getByRole('button', { name: /^Rafter/ }).click();
  await expect(page.locator('.picked')).toContainText('cut to 57-1/8 in');
  await page.getByRole('link', { name: 'Get the plan' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('The Cottage: your plan');
});

test('fits the screen', async ({ page }) => {
  await openDesign(page);
  await noOverflow(page);
});

test('the home page and style guide fit, and their pictures load', async ({ page }) => {
  for (const path of ['', 'style/']) {
    await page.goto(path);
    await noOverflow(page);
    for (const img of await page.locator('img').all()) {
      await img.scrollIntoViewIfNeeded();
      await expect
        .poll(() => img.evaluate((e: HTMLImageElement) => e.naturalWidth))
        .toBeGreaterThan(0);
    }
  }
});

test('doors open and close, one by one or all together', async ({ page }) => {
  const errors = await openDesign(page);
  await page.getByRole('button', { name: 'Front', exact: true }).click();
  await page.waitForTimeout(1500); // The camera glides into place.
  const tools = page.getByRole('button', { name: 'Open doors' });
  await changesPicture(page, () => tools.click());
  await page.getByRole('button', { name: 'Close doors' }).click();
  await page.waitForTimeout(1500);

  await page.getByRole('button', { name: 'Look closer' }).click();
  const chicken = page.getByLabel('Chicken door');
  await expect(chicken).not.toBeChecked();
  await changesPicture(page, () => page.getByLabel('Left door').check());
  await expect(page.getByRole('button', { name: 'Close doors' })).toBeVisible();
  await chicken.check();
  await page.getByRole('button', { name: 'Close doors' }).click();
  await expect(chicken).not.toBeChecked();
  expect(errors).toEqual([]);
});

test('clicking a door opens it', async ({ page }) => {
  await openDesign(page);
  await page.getByRole('button', { name: 'Front', exact: true }).click();
  await page.waitForTimeout(1500);
  const box = (await canvas(page).boundingBox())!;
  await canvas(page).click({ position: { x: box.width / 2 - 20, y: box.height / 2 } });
  await expect(page.getByRole('button', { name: 'Close doors' })).toBeVisible();
  await expect(page.locator('.picked')).toBeEmpty();
});

test('hides a large part, and puts it back', async ({ page }) => {
  const errors = await openDesign(page);
  const picked = page.locator('.picked');
  await page.getByRole('button', { name: 'Look closer' }).click();
  await page.getByRole('button', { name: /^Front siding/ }).click();
  await changesPicture(page, () => picked.getByRole('button', { name: 'Hide front wall' }).click());
  await expect(picked).toContainText('Hidden: front wall');
  await expect(page.getByLabel('Front wall')).not.toBeChecked();
  await changesPicture(page, () => page.getByLabel('Roof', { exact: true }).last().uncheck());
  await expect(picked).toContainText('Hidden: roof, front wall');
  await changesPicture(page, () => picked.getByRole('button', { name: 'Put back' }).click());
  await expect(picked).toBeEmpty();
  await expect(page.getByLabel('Front wall')).toBeChecked();
  expect(errors).toEqual([]);
});
