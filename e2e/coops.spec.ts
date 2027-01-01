import { expect, test } from '@playwright/test';
import { noOverflow } from './helpers';

test('the gallery filters coops, and remembers how', async ({ page }) => {
  await page.goto('');
  await page.getByRole('contentinfo').getByRole('link', { name: 'Coops', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Our coops');
  const cards = page.getByRole('main').getByRole('listitem');
  await expect(cards).toHaveCount(8);
  await page.getByRole('button', { name: 'Walk in' }).click();
  await expect(page.getByRole('status')).toHaveText('4 of 8 coops');
  await page.getByRole('button', { name: 'Up to 64' }).click();
  await expect(page.getByRole('link', { name: 'Porch coop' })).toBeHidden();
  await noOverflow(page);
  await page.getByRole('link', { name: 'Modern' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Modern');
  await page.goBack();
  await expect(page.getByRole('status')).toHaveText('3 of 8 coops');
  await expect(page.getByRole('button', { name: 'Walk in' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('says so when no coop fits, and can show them all again', async ({ page }) => {
  await page.goto('coops/?hens=9&area=32&walkin=nonsense');
  await expect(page.getByText('None of them fit.')).toBeVisible();
  await page.getByRole('button', { name: 'Show all' }).click();
  await expect(page.getByRole('status')).toHaveText('8 coops');
});

for (const id of ['farmhouse', 'aframe', 'homestead'])
  test(`the ${id} page has its pictures and leads on`, async ({ page }) => {
    await page.goto(`coops/${id}/`);
    await noOverflow(page);
    for (const image of await page.getByRole('main').getByRole('img').all()) {
      await image.scrollIntoViewIfNeeded();
      await expect
        .poll(() => image.evaluate((i: HTMLImageElement) => i.naturalWidth))
        .toBeGreaterThan(0);
    }
    await expect(page.getByRole('link', { name: 'Get the plan' })).toHaveAttribute(
      'href',
      new RegExp(`/plan/\\?.*m=${id}`),
    );
    await page.getByRole('link', { name: 'Make it yours' }).click();
    await expect(page).toHaveURL(new RegExp(`/design/\\?.*m=${id}`));
  });

test('a run on a coop page opens that run in the designer', async ({ page }) => {
  await page.goto('coops/garden/');
  await page.getByRole('link', { name: '16 ft' }).click();
  await expect(page).toHaveURL(/m=garden.*run=attached-192/);
});

test('every guide opens from the list', async ({ page }) => {
  await page.goto('guides/');
  const titles = await page.getByRole('main').getByRole('link').allTextContents();
  expect(titles).toHaveLength(4);
  for (const title of titles) {
    await page.getByRole('main').getByRole('link', { name: title }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await noOverflow(page);
    await page.getByRole('link', { name: 'All guides' }).click();
  }
});
