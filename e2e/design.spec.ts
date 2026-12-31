import { expect, test } from '@playwright/test';
import { canvas, changesPicture, openDesign } from './helpers';

test('the home page leads to the designer', async ({ page }) => {
  await page.goto('');
  await page.getByRole('link', { name: 'Design yours' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Design your coop');
  await expect(canvas(page)).toBeVisible();
});

test('A2: changing the roof changes the picture, cost and shopping list', async ({ page }) => {
  const errors = await openDesign(page);
  await expect(page.locator('.total')).toHaveText('About $1,380');
  await changesPicture(page, () => page.getByRole('radio', { name: /Asphalt shingles/ }).check());
  await expect(page.locator('.total')).toHaveText('About $1,370');
  await page.getByRole('link', { name: 'Get the plan' }).click();
  const shopping = page.getByRole('region', { name: 'Shopping list' });
  await expect(shopping).toContainText('Architectural shingles');
  await expect(shopping).not.toContainText('Corrugated metal panel');
  await expect(shopping).toContainText('$1,372.78');
  expect(errors).toEqual([]);
});

test('A3: a copied link opens the same design in a private window', async ({ page, browser }) => {
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await openDesign(page);
  await page.getByRole('radio', { name: 'Sage' }).check();
  await page.getByRole('radio', { name: /4 boxes/ }).check();
  await page.getByRole('radio', { name: /Bare plywood/ }).check();
  const total = await page.locator('.total').textContent();
  await page.getByRole('button', { name: 'Copy link' }).click();
  await expect(page.getByText('Link copied')).toBeVisible();
  const link = await page.evaluate(() => navigator.clipboard.readText());

  const elsewhere = await browser.newContext();
  const fresh = await elsewhere.newPage();
  await fresh.goto(link);
  for (const name of ['Sage', /4 boxes/, /Bare plywood/])
    await expect(fresh.getByRole('radio', { name })).toBeChecked();
  await expect(fresh.locator('.total')).toHaveText(total!);
  await elsewhere.close();
});

test('the Back button undoes a choice', async ({ page }) => {
  await openDesign(page);
  await page.getByRole('radio', { name: /Asphalt shingles/ }).check();
  await page.getByRole('radio', { name: /Bare plywood/ }).check();
  await expect(page).toHaveURL(/r=shingle.*f=bare/);
  await page.goBack();
  await expect(page.getByRole('radio', { name: /Sheet vinyl/ })).toBeChecked();
  await expect(page.getByRole('radio', { name: /Asphalt shingles/ })).toBeChecked();
  await page.goBack();
  await expect(page.getByRole('radio', { name: /Corrugated metal/ })).toBeChecked();
});

test('changing coops keeps the choices that still fit', async ({ page }) => {
  const errors = await openDesign(page);
  await page.getByRole('radio', { name: 'Sage' }).check();
  await page.getByRole('radio', { name: /Asphalt shingles/ }).check();
  await page.getByRole('radio', { name: /Attached to the coop/ }).check();
  for (const name of [
    'Farmhouse',
    'Garden cottage',
    'Modern',
    'Homestead',
    'Breezeway',
    'Bantam',
  ]) {
    await changesPicture(page, () => page.getByRole('radio', { name: RegExp(name) }).check());
    await expect(page.getByRole('radio', { name: 'Sage' })).toBeChecked();
    await expect(page.getByRole('radio', { name: /Asphalt shingles/ })).toBeChecked();
  }
  await expect(page.getByRole('radio', { name: /Built in, under the same roof/ })).toBeChecked();
  await expect(page).toHaveURL(/m=bantam.*run=none/);
  expect(errors).toEqual([]);
});

test('a gable roof is offered where it fits, and is dropped where it does not', async ({
  page,
}) => {
  await openDesign(page);
  const gable = page.getByRole('radio', { name: /^Gable/ });
  await changesPicture(page, () => gable.check());
  await expect(page).toHaveURL(/s=gable/);
  await expect(page.locator('.total')).toHaveText('About $1,500');
  await expect(page.getByText('expect drips by the doors')).toBeVisible();
  await changesPicture(page, () => page.getByRole('radio', { name: /Homestead/ }).check());
  await expect(gable).toBeChecked();
  await changesPicture(page, () => page.getByRole('radio', { name: /Bantam/ }).check());
  await expect(gable).toBeDisabled();
  await expect(page.getByRole('radio', { name: /^Slanted/ })).toBeChecked();
  await expect(page.getByText('it only comes slanted')).toBeVisible();
});

test('adds a run, sizes it and prints it in the plan', async ({ page }) => {
  await openDesign(page);
  await expect(page.getByRole('group', { name: 'Run length' })).toBeHidden();
  await changesPicture(page, () =>
    page.getByRole('radio', { name: /Attached to the coop/ }).check(),
  );
  await expect(page.locator('.total')).toHaveText('About $1,870');
  await expect(page.getByText('Snow can pile up on a wire mesh top.')).toBeVisible();
  await changesPicture(page, () => page.getByRole('radio', { name: /^12 ft/ }).check());
  await expect(page).toHaveURL(/run=attached-144/);
  await page.getByRole('link', { name: 'Get the plan' }).click();
  await expect(page.getByRole('region', { name: 'Summary' })).toContainText(
    '8 ft by 12 ft, attached to the coop',
  );
  await expect(page.getByRole('region', { name: 'Cut list' })).toContainText('Run panel upright');
});

test('the Garden cottage has its own window size and starts without a run', async ({ page }) => {
  await openDesign(page);
  await changesPicture(page, () => page.getByRole('radio', { name: /Garden cottage/ }).check());
  await expect(page).toHaveURL(/m=garden.*s=gable.*w=slider-12x18-5.*run=none/);
  await expect(page.getByRole('radio', { name: '18 x 23 in' })).toBeDisabled();
  await expect(page.getByText("Bigger windows don't fit beside the door.")).toBeVisible();
  await expect(page.getByRole('radio', { name: 'No run' })).toBeChecked();
  await expect(page.getByRole('radio', { name: 'Slanted' })).toBeDisabled();
});

test('the Modern always has its long window', async ({ page }) => {
  await openDesign(page);
  await changesPicture(page, () => page.getByRole('radio', { name: /Modern/ }).check());
  await expect(page).toHaveURL(/m=modern.*s=slant.*w=slider-18x23-2.*c=/);
  await expect(page.locator('.total')).toHaveText('About $2,070');
  await expect(page.getByText('The long window over the nest boxes always comes')).toBeVisible();
  await page.getByRole('link', { name: 'Get the plan' }).click();
  await expect(page.getByText('plus a long one, 10 x 35 in')).toBeVisible();
});

test('the A-frame comes with a metal roof and one square window', async ({ page }) => {
  const errors = await openDesign(page);
  await page.getByRole('radio', { name: /Asphalt shingles/ }).check();
  await changesPicture(page, () => page.getByRole('radio', { name: /A-frame/ }).check());
  await expect(page).toHaveURL(/m=aframe&r=metal.*w=slider-18x23-0/);
  await expect(page.locator('.total')).toHaveText('About $1,690');
  await expect(page.getByRole('radio', { name: /Asphalt shingles/ })).toBeDisabled();
  // Going on to another coop brings its windows back.
  await page.getByRole('radio', { name: /Farmhouse/ }).check();
  await expect(page).toHaveURL(/m=farmhouse.*w=slider-18x23-2/);
  expect(errors).toEqual([]);
});

test('the Garden cottage takes a run under its own roof', async ({ page }) => {
  await openDesign(page, '?m=garden');
  const lengths = page.getByRole('group', { name: 'Run length' }).getByRole('radio');
  await expect(lengths).toHaveCount(0);
  await changesPicture(page, () => page.getByRole('radio', { name: /^Attached/ }).check());
  await expect(page).toHaveURL(/m=garden.*run=attached-144/);
  await expect(lengths).toHaveCount(3);
  await expect(page.locator('.total')).toHaveText('About $3,610');
  await expect(page.getByText('A full flock of 12 needs the 16 ft one.')).toBeVisible();
});

test('the Farmhouse takes a run under its own roof', async ({ page }) => {
  const errors = await openDesign(page, '?m=cottage&run=detached-192');
  await changesPicture(page, () => page.getByRole('radio', { name: /Farmhouse/ }).check());
  await expect(page).toHaveURL(/m=farmhouse.*s=gable.*run=attached-96/);
  await expect(page.locator('.total')).toHaveText('About $2,320');
  const lengths = page.getByRole('group', { name: 'Run length' }).getByRole('radio');
  await expect(lengths).toHaveCount(3);
  await changesPicture(page, () => page.getByRole('radio', { name: /^4 ft/ }).check());
  await expect(page).toHaveURL(/run=attached-48/);
  await expect(page.getByText('Snow can pile up on a wire mesh top.')).toBeHidden();
  await page.getByRole('link', { name: 'Get the plan' }).click();
  const summary = page.getByRole('region', { name: 'Summary' });
  await expect(summary).toContainText('4 ft by 4 ft, under the same roof');
  await expect(page.getByRole('region', { name: 'Cut list' })).toContainText('Barn door brace');
  expect(errors).toEqual([]);
});

test('what does not apply stays visible with the reason', async ({ page }) => {
  await openDesign(page);
  await page.getByRole('radio', { name: /^0/ }).check();
  await expect(page.getByRole('radio', { name: /Ready-made sliding window/ })).toBeDisabled();
  await expect(page.getByText('Add a window to choose its type and size.')).toBeVisible();
});

test('checks the flock and suggests savings', async ({ page }) => {
  await openDesign(page);
  await page.getByLabel('Hens you want').fill('9');
  await expect(page.getByText('This coop holds 8 at most.')).toBeVisible();
  await page.getByRole('button', { name: /Bare plywood floor save \$86/ }).click();
  await expect(page.getByRole('radio', { name: /Bare plywood/ })).toBeChecked();
});

test('explains a link it cannot use', async ({ page }) => {
  await openDesign(page, '?m=bantam&run=attached-96');
  await expect(page.locator('.notice')).toContainText("Part of this link didn't work");
  await expect(page.getByRole('radio', { name: /Bantam/ })).toBeChecked();
  await page.goto('design/?r=thatch');
  await expect(page.locator('.notice')).toContainText("Part of this link didn't work");
});

test('paints the coop in colors someone picks, as one step to undo', async ({ page }) => {
  await openDesign(page);
  await page.getByRole('radio', { name: 'Pick your own' }).check();
  const own = page.getByRole('group', { name: 'Your own colors' });
  await expect(own.getByLabel('Siding')).toHaveValue('#a63a2b');
  await changesPicture(page, async () => {
    await own.getByLabel('Siding').fill('#111111');
    await own.getByLabel('Siding').fill('#4c6b73');
  });
  await own.getByLabel('Doors').fill('#dfbd8b');
  await expect(page).toHaveURL(/c=4c6b73-fbf7ef-dfbd8b$/);
  await page.reload();
  await expect(own.getByLabel('Doors')).toHaveValue('#dfbd8b');
  await page.goBack();
  await expect(page).toHaveURL(/c=barn-red$/);
  await expect(page.getByRole('radio', { name: 'Barn red' })).toBeChecked();
});
