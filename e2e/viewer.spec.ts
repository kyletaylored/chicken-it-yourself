import { expect, test, type Page } from '@playwright/test';

const canvas = (page: Page) => page.locator('.stage canvas');

/** Opens the viewer and waits until the coop has been drawn. */
async function open(page: Page, query = '') {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`design/${query}`);
  await expect(canvas(page)).toBeVisible();
  await expect.poll(async () => (await canvas(page).screenshot()).length).toBeGreaterThan(20_000);
  return errors;
}

/** Runs an action and checks that the 3D picture changes because of it. */
async function changesPicture(page: Page, action: () => Promise<unknown>) {
  const before = await canvas(page).screenshot();
  await action();
  await expect.poll(async () => before.equals(await canvas(page).screenshot())).toBe(false);
}

test('the home page leads to the 3D view', async ({ page }) => {
  await page.goto('');
  await page.getByRole('link', { name: 'See it in 3D' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('The Cottage in 3D');
  await expect(canvas(page)).toBeVisible();
});

test('shows a part picked from the list', async ({ page }) => {
  const errors = await open(page);
  await changesPicture(page, () => page.getByRole('button', { name: /^Back stud/ }).click());
  const picked = page.locator('.picked');
  await expect(picked.getByRole('heading')).toHaveText('Back stud');
  await expect(picked).toContainText('2x4, cut to 38-3/8 in');
  await expect(picked).toContainText('The coop has 5 of these.');
  await picked.getByRole('button', { name: 'Clear' }).click();
  await expect(picked.getByRole('heading')).toHaveText('Pick a part');
  expect(errors).toEqual([]);
});

test('shows a part picked by clicking the coop', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'Front', exact: true }).click();
  await page.waitForTimeout(1500); // The camera glides into place.
  const box = (await canvas(page).boundingBox())!;
  await canvas(page).click({ position: { x: box.width / 2, y: box.height / 2 } });
  await expect(page.locator('.picked h2')).not.toHaveText('Pick a part');
  const inList = await page.locator('.panel ul').evaluate((ul) => {
    const row = ul.querySelector('[aria-pressed="true"]')!.getBoundingClientRect();
    const box = ul.getBoundingClientRect();
    return row.top >= box.top - 1 && row.bottom <= box.bottom + 1;
  });
  expect(inList).toBe(true);
});

test('layers, views and pulling apart change the picture', async ({ page }) => {
  const errors = await open(page);
  await changesPicture(page, () => page.getByLabel('Siding and trim').uncheck());
  await changesPicture(page, () => page.getByRole('button', { name: 'Inside' }).click());
  await changesPicture(page, () => page.getByLabel('Pull apart').fill('100'));
  await changesPicture(page, () => page.getByLabel('Person, 5 ft 8 in').check());
  await changesPicture(page, () => page.getByRole('button', { name: 'Reset' }).click());
  await expect(page.getByLabel('Siding and trim')).toBeChecked();
  expect(errors).toEqual([]);
});

test('turns from the keyboard', async ({ page }) => {
  await open(page);
  await page.locator('.stage').focus();
  await changesPicture(page, () => page.keyboard.press('ArrowRight'));
});

test('builds the design in the address', async ({ page }) => {
  await open(page, '?v=1&m=cottage&r=pvc&w=shutter-18x23-4&n=2');
  await expect(page.getByRole('button', { name: /^Purlin/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Shutter/ })).toContainText('4');
  await expect(page.locator('.notice')).toHaveCount(0);
});

test('explains a link it cannot use', async ({ page }) => {
  await open(page, '?m=homestead');
  await expect(page.locator('.notice')).toContainText('Homestead is not available yet.');
  await page.goto('design/?r=thatch');
  await expect(page.locator('.notice')).toContainText("Part of this link didn't work");
});

test('falls back to a drawing without 3D', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto('design/');
  await expect(page.getByText("Your browser can't show the 3D view")).toBeVisible();
  await expect(page.getByRole('img', { name: /Drawing of a raised coop/ })).toBeVisible();
  await page.getByRole('button', { name: /^Rafter/ }).click();
  await expect(page.locator('.picked')).toContainText('cut to 59-15/16 in');
});

test('fits the screen', async ({ page }) => {
  await open(page);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(overflow).toBe(0);
});
