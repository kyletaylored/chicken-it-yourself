import { expect, test } from '@playwright/test';
import { canvas, noOverflow, watchErrors } from './helpers';

test('A1: helps someone choose, and opens the coop in the designer', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('');
  await page.getByRole('main').getByRole('link', { name: 'Help me choose' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Find your coop');
  const pick = page.getByRole('region', { name: 'Our pick' });
  await expect(pick.getByRole('heading', { level: 3 })).toHaveText('Saltbox with an 8 ft run');
  await expect(pick).toContainText('About $2,370 in materials');
  await noOverflow(page);

  await page.getByRole('radio', { name: 'Yes' }).check();
  await page.getByLabel('How many hens?').fill('9');
  await expect(pick.getByRole('heading', { level: 3 })).toHaveText('Modern with a 16 ft run');
  await page.getByRole('button', { name: 'One more' }).click();
  await expect(page).toHaveURL(/hens=10.*walkin=yes/);
  await expect(pick.getByRole('heading', { level: 3 })).toHaveText(
    'Garden cottage with a 16 ft run',
  );

  await pick.getByRole('link', { name: /Make it yours/ }).click();
  await expect(canvas(page)).toBeVisible();
  await expect(page).toHaveURL(/m=garden.*run=attached-192/);
  await expect(page.locator('.total')).toHaveText('About $3,980');
  await expect(page.getByLabel('Hens you want')).toHaveValue('10');

  await page.goBack();
  await expect(page.getByLabel('How many hens?')).toHaveValue('10');
  expect(errors).toEqual([]);
});

test('says when nothing fits every answer', async ({ page }) => {
  await page.goto('choose/?hens=20&day=run&space=small&walkin=yes&budget=2000');
  const closest = page.getByRole('region', { name: 'Closest match' });
  await expect(closest).toContainText('For 20 hens, plan on more than one coop.');
  await expect(closest).toContainText('Costs more than your budget.');
  await expect(page.getByRole('region', { name: 'Our pick' })).toHaveCount(0);
  await noOverflow(page);
});
