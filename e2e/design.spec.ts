import { expect, test } from '@playwright/test';
import { canvas, changesPicture, choice, choose, open, openDesign } from './helpers';

test('the home page leads to the designer', async ({ page }) => {
  await page.goto('');
  await page.getByRole('link', { name: 'Design your coop' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Design your coop');
  await expect(canvas(page)).toBeVisible();
});

test('A2: changing the roof changes the picture, cost and shopping list', async ({ page }) => {
  const errors = await openDesign(page);
  await expect(page.locator('.total')).toHaveText('About $1,860');
  await changesPicture(page, () => choose(page, 'Roof', /Asphalt shingles/));
  await expect(page.locator('.total')).toHaveText('About $1,830');
  await page.getByRole('link', { name: 'Get the plan' }).click();
  const shopping = page.getByRole('region', { name: 'Shopping list' });
  await expect(shopping).toContainText('Architectural shingles');
  await expect(shopping).not.toContainText('Corrugated metal panel');
  await expect(shopping).toContainText('$1,831.68');
  expect(errors).toEqual([]);
});

test('A3: a copied link opens the same design in a private window', async ({ page, browser }) => {
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await openDesign(page, '?m=homestead');
  await choose(page, 'Color', 'Sage');
  await choose(page, 'Inside', /6 boxes/);
  await choose(page, 'Inside', /Bare plywood/);
  const total = await page.locator('.total').textContent();
  await page.getByRole('button', { name: 'Copy link' }).click();
  await expect(page.getByText('Link copied')).toBeVisible();
  const link = await page.evaluate(() => navigator.clipboard.readText());

  const elsewhere = await browser.newContext();
  const fresh = await elsewhere.newPage();
  await fresh.goto(link);
  await expect(await choice(fresh, 'Color', 'Sage')).toBeChecked();
  for (const name of [/6 boxes/, /Bare plywood/])
    await expect(await choice(fresh, 'Inside', name)).toBeChecked();
  await expect(fresh.locator('.total')).toHaveText(total!);
  await elsewhere.close();
});

test('the Back button undoes a choice', async ({ page }) => {
  await openDesign(page);
  await choose(page, 'Roof', /Asphalt shingles/);
  await choose(page, 'Inside', /Bare plywood/);
  await expect(page).toHaveURL(/r=shingle.*f=bare/);
  await page.goBack();
  await expect(await choice(page, 'Inside', /Sheet vinyl/)).toBeChecked();
  await expect(await choice(page, 'Roof', /Asphalt shingles/)).toBeChecked();
  await page.goBack();
  await expect(await choice(page, 'Roof', /Corrugated metal/)).toBeChecked();
});

test('changing coops keeps the choices that still fit', async ({ page }) => {
  const errors = await openDesign(page);
  await choose(page, 'Color', 'Sage');
  await choose(page, 'Roof', /Asphalt shingles/);
  await choose(page, 'Run', /Attached to the coop/);
  for (const name of ['Farmhouse', 'Garden cottage', 'Modern', 'Homestead', 'Breezeway', 'Loft']) {
    await changesPicture(page, () => choose(page, 'Coop', RegExp(name)));
    await expect(await choice(page, 'Color', 'Sage')).toBeChecked();
    await expect(await choice(page, 'Roof', /Asphalt shingles/)).toBeChecked();
  }
  await expect(await choice(page, 'Run', /Built in, under the same roof/)).toBeChecked();
  await expect(page).toHaveURL(/m=loft.*run=none/);
  expect(errors).toEqual([]);
});

test('a roof shape is offered where it fits, and is dropped where it does not', async ({
  page,
}) => {
  await openDesign(page, '?m=homestead');
  await expect(await choice(page, 'Roof', /^Slanted/)).toBeChecked();
  await changesPicture(page, () => choose(page, 'Roof', /^Gable/));
  await expect(page).toHaveURL(/s=gable/);
  await expect(page.locator('.total')).toHaveText('About $2,380');
  await expect(page.getByText('expect drips by the doors')).toBeVisible();
  await changesPicture(page, () => choose(page, 'Coop', /Breezeway/));
  await expect(await choice(page, 'Roof', /^Gable/)).toBeDisabled();
  await expect(await choice(page, 'Roof', /^Slanted/)).toBeChecked();
  await expect(page.getByText('it only comes slanted')).toBeVisible();
  await changesPicture(page, () => choose(page, 'Coop', /Saltbox/));
  await expect(await choice(page, 'Roof', /^Gable/)).toBeChecked();
});

test('adds a run, sizes it and prints it in the plan', async ({ page }) => {
  await openDesign(page);
  const length = await choice(page, 'Run', /^12 ft/);
  await expect(length).toBeDisabled();
  await expect(page.getByText('Add a run to choose its length.')).toBeVisible();
  await changesPicture(page, () => choose(page, 'Run', /Attached to the coop/));
  await expect(page.locator('.total')).toHaveText('About $2,370');
  await expect(page.getByText('Snow can pile up on a wire mesh top.')).toBeVisible();
  await changesPicture(page, () => choose(page, 'Run', /^12 ft/));
  await expect(page).toHaveURL(/run=attached-144/);
  await page.getByRole('link', { name: 'Get the plan' }).click();
  await expect(page.getByRole('region', { name: 'Summary' })).toContainText(
    '8 ft by 12 ft, attached to the coop',
  );
  await expect(page.getByRole('region', { name: 'Cut list' })).toContainText('Run panel upright');
});

test('the Garden cottage has its own window size and starts without a run', async ({ page }) => {
  await openDesign(page);
  await changesPicture(page, () => choose(page, 'Coop', /Garden cottage/));
  await expect(page).toHaveURL(/m=garden.*s=gable.*w=slider-12x18-5.*run=none/);
  await expect(await choice(page, 'Windows', '18 x 23 in')).toBeDisabled();
  await expect(page.getByText("Bigger windows don't fit beside the door.")).toBeVisible();
  await expect(await choice(page, 'Run', 'No run')).toBeChecked();
  await expect(await choice(page, 'Roof', 'Slanted')).toBeDisabled();
});

test('the Modern always has its long window', async ({ page }) => {
  await openDesign(page);
  await changesPicture(page, () => choose(page, 'Coop', /Modern/));
  await expect(page).toHaveURL(/m=modern.*s=slant.*w=slider-18x23-2.*c=/);
  await expect(page.locator('.total')).toHaveText('About $2,200');
  await open(page, 'Windows');
  await expect(page.getByText('The long window over the nest boxes always comes')).toBeVisible();
  await page.getByRole('link', { name: 'Get the plan' }).click();
  await expect(page.getByText('plus a long one, 10 x 35 in')).toBeVisible();
});

test('the A-frame comes with a metal roof and one square window', async ({ page }) => {
  const errors = await openDesign(page);
  await choose(page, 'Roof', /Asphalt shingles/);
  await changesPicture(page, () => choose(page, 'Coop', /A-frame/));
  await expect(page).toHaveURL(/m=aframe&r=metal.*w=slider-18x23-0/);
  await expect(page.locator('.total')).toHaveText('About $1,790');
  await expect(await choice(page, 'Roof', /Asphalt shingles/)).toBeDisabled();
  // Going on to another coop brings its windows back.
  await choose(page, 'Coop', /Farmhouse/);
  await expect(page).toHaveURL(/m=farmhouse.*w=slider-18x23-2/);
  expect(errors).toEqual([]);
});

test('the Garden cottage takes a run under its own roof', async ({ page }) => {
  await openDesign(page, '?m=garden');
  const lengths = page.getByRole('group', { name: 'Run length' }).getByRole('radio');
  await open(page, 'Run');
  await expect(lengths.first()).toBeDisabled();
  await changesPicture(page, () => choose(page, 'Run', /^Attached/));
  await expect(page).toHaveURL(/m=garden.*run=attached-144/);
  await expect(lengths).toHaveCount(3);
  await expect(lengths.first()).toBeEnabled();
  await expect(page.locator('.total')).toHaveText('About $3,730');
  await expect(page.getByText('A full flock of 12 needs the 16 ft one.')).toBeVisible();
});

test('the Modern takes a run under its own roof', async ({ page }) => {
  await openDesign(page, '?m=modern');
  await open(page, 'Run');
  await expect(await choice(page, 'Run', 'No run')).toBeChecked();
  await changesPicture(page, () => choose(page, 'Run', /^Attached/));
  await expect(page).toHaveURL(/m=modern.*run=attached-144/);
  await expect(page.getByRole('group', { name: 'Run length' }).getByRole('radio')).toHaveCount(3);
  await expect(page.locator('.total')).toHaveText('About $3,240');
});

test('the Farmhouse takes a run under its own roof', async ({ page }) => {
  const errors = await openDesign(page, '?m=saltbox&run=detached-192');
  await changesPicture(page, () => choose(page, 'Coop', /Farmhouse/));
  await expect(page).toHaveURL(/m=farmhouse.*s=gable.*run=attached-96/);
  await expect(page.locator('.total')).toHaveText('About $2,450');
  await open(page, 'Run');
  const lengths = page.getByRole('group', { name: 'Run length' }).getByRole('radio');
  await expect(lengths).toHaveCount(3);
  await changesPicture(page, () => choose(page, 'Run', /^4 ft/));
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
  await choose(page, 'Windows', /^0/);
  await expect(await choice(page, 'Windows', /Ready-made sliding window/)).toBeDisabled();
  await expect(page.getByText('Add a window to choose its type and size.')).toBeVisible();
});

test('checks the flock before anything else', async ({ page }) => {
  await openDesign(page);
  await page.getByLabel('Hens you want').fill('9');
  await expect(page.getByText('This coop holds 8 at most.')).toBeVisible();
  await expect(page.locator('.bar')).toContainText('Too small for 9 hens');
  await expect(page.getByRole('radio', { name: /Loft.*Too small for 9/ })).toBeVisible();
  await expect(page.getByRole('radio', { name: /Homestead.*Too small/ })).toHaveCount(0);
});

test('a way to save can be switched off again', async ({ page }) => {
  await openDesign(page);
  await choose(page, 'Windows', /^4/);
  await open(page, 'Budget');
  const floor = page.getByRole('switch', { name: /Bare plywood floor/ });
  await expect(floor).toHaveAccessibleName(/save \$86/);
  await floor.check();
  await expect(floor).toHaveAccessibleName(/saving \$86/);
  await page.getByRole('switch', { name: /No windows/ }).check();
  await expect(page).toHaveURL(/f=bare.*w=slider-18x23-0/);
  await page.getByRole('switch', { name: /No windows/ }).uncheck();
  await floor.uncheck();
  await expect(page).toHaveURL(/f=vinyl.*w=slider-18x23-4/);
});

test('choices a coop cannot have come back with one that can', async ({ page }) => {
  await openDesign(page);
  await choose(page, 'Roof', /Asphalt shingles/);
  await choose(page, 'Windows', /^4/);
  await choose(page, 'Run', /Standing on its own/);
  await choose(page, 'Coop', /A-frame/);
  const kept = page.locator('.kept');
  await expect(kept).toContainText("The A-frame can't have shingles, a run yet or extra windows.");
  await expect(await choice(page, 'Run', /Attached/)).toBeDisabled();
  await expect(page.getByText('You can add one to the Farmhouse, Garden cottage')).toBeVisible();
  // Even after opening the page again.
  await page.reload();
  await expect(kept).toBeVisible();
  await choose(page, 'Coop', /Saltbox.*Up to 8/);
  await expect(page).toHaveURL(/m=saltbox&r=shingle.*w=slider-18x23-4.*run=detached-96/);
  await expect(kept).toBeHidden();
});

test('undo, redo and start over', async ({ page }) => {
  await openDesign(page);
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  await expect(button('Undo')).toBeDisabled();
  await choose(page, 'Color', 'Sage');
  await choose(page, 'Roof', /Asphalt shingles/);
  await button('Undo').click();
  await expect(page).toHaveURL(/r=metal.*c=sage/);
  await button('Redo').click();
  await expect(page).toHaveURL(/r=shingle.*c=sage/);
  await expect(button('Redo')).toBeDisabled();
  await button('Start over').click();
  await expect(page).toHaveURL(/r=metal.*c=harbor/);
  await button('Undo').click();
  await expect(page).toHaveURL(/r=shingle.*c=sage/);
});

test('moves between tabs from the keyboard and with Next', async ({ page }) => {
  await openDesign(page);
  await page.getByRole('tab', { name: 'Coop' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Run' })).toBeFocused();
  await page.getByRole('button', { name: 'Next: Roof' }).click();
  await expect(page.getByRole('group', { name: 'Roof shape' })).toBeVisible();
});

test('explains a link it cannot use', async ({ page }) => {
  await openDesign(page, '?m=loft&run=attached-96');
  await expect(page.locator('.notice')).toContainText("Part of this link didn't work");
  await expect(await choice(page, 'Coop', /Loft/)).toBeChecked();
  await page.goto('design/?m=cottage&run=attached-96');
  await expect(page.locator('.notice')).toContainText("Part of this link didn't work");
  await expect(await choice(page, 'Coop', /Saltbox/)).toBeChecked();
  await page.goto('design/?r=thatch');
  await expect(page.locator('.notice')).toContainText("Part of this link didn't work");
});

test('paints the coop in colors someone picks, as one step to undo', async ({ page }) => {
  await openDesign(page);
  await choose(page, 'Color', 'Pick your own');
  const own = page.getByRole('group', { name: 'Your own colors' });
  await expect(own.getByLabel('Siding')).toHaveValue('#3f606b');
  await changesPicture(page, async () => {
    await own.getByLabel('Siding').fill('#111111');
    await own.getByLabel('Siding').fill('#4c6b73');
  });
  await own.getByLabel('Doors').fill('#dfbd8b');
  await expect(page).toHaveURL(/c=4c6b73-fbf7ef-dfbd8b$/);
  await page.reload();
  await open(page, 'Color');
  await expect(own.getByLabel('Doors')).toHaveValue('#dfbd8b');
  await page.goBack();
  await expect(page).toHaveURL(/c=harbor$/);
  await expect(await choice(page, 'Color', 'Harbor blue')).toBeChecked();
});

test('on a phone the page scrolls, and the coop and price stay in sight', async ({ page }) => {
  test.skip(test.info().project.name !== 'phone');
  await page.setViewportSize({ width: 360, height: 560 });
  await openDesign(page);
  for (const mode of ['Look closer', 'Customize']) {
    await page.getByRole('button', { name: mode }).click();
    // Nothing scrolls up and down inside the page.
    const inner = await page.locator('main *').evaluateAll(
      (all) =>
        all.filter((e) => {
          const { overflowY } = getComputedStyle(e);
          return /auto|scroll/.test(overflowY) && e.scrollHeight > e.clientHeight + 1;
        }).length,
    );
    expect(inner).toBe(0);
  }
  const next = page.getByRole('button', { name: /^Next/ });
  await next.scrollIntoViewIfNeeded();
  const spot = async (what: string) => (await page.locator(what).boundingBox())!;
  const [picture, tabs, bar] = [
    await spot('.viewer-stage'),
    await spot('.tabs'),
    await spot('.bar'),
  ];
  expect(picture.y).toBe(0);
  expect(tabs.y).toBeCloseTo(picture.height, 0);
  expect(bar.y + bar.height).toBeCloseTo(560, 0);
  expect(bar.y - (tabs.y + tabs.height)).toBeGreaterThan(200);
  // The next tab starts at its top, right under the tabs.
  await next.click();
  await expect(page.getByRole('tab', { name: 'Run' })).toHaveAttribute('aria-selected', 'true');
  const heading = page.getByRole('tabpanel').locator('legend, h2').first();
  const top = (await heading.boundingBox())!.y - (tabs.y + tabs.height);
  expect(top).toBeGreaterThan(0);
  expect(top).toBeLessThan(60);
});

test('adds a long window and a vent to the Garden cottage, and takes them off', async ({
  page,
}) => {
  const errors = await openDesign(page, '?m=garden');
  const total = page.locator('.total');
  const before = (await total.textContent())!;
  await open(page, 'Windows');
  const long = page.getByRole('switch', { name: /Long window/ });
  const vent = page.getByRole('switch', { name: /Gable vent/ });
  await changesPicture(page, () => long.check());
  await vent.check();
  await expect(page).toHaveURL(/x=long-window\.vent$/);
  await expect(total).toHaveText('About $2,640');
  await long.uncheck();
  await vent.uncheck();
  await expect(total).toHaveText(before);
  expect(errors).toEqual([]);
});
