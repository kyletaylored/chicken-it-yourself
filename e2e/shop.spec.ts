import { expect, test } from '@playwright/test';
import { noOverflow, watchErrors } from './helpers';

test('the shop packet follows the design, and prints', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('shop/?v=1&m=modern&run=attached-144');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Modern: shop packet');
  await expect(page).toHaveTitle(/^Modern shop packet/);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  const load = page.getByRole('region', { name: 'Loading the trailer' });
  await expect(load.getByRole('rowheader', { name: 'Right wall' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Time log' })).toContainText('Build the run');
  await expect(page.getByRole('region', { name: 'Labels' })).toContainText('MOD-RAFTER-1');
  await noOverflow(page);
  await page.emulateMedia({ media: 'print' });
  await page.setViewportSize({ width: 710, height: 950 });
  await expect(page.getByRole('button')).toHaveCount(0);
  await expect(page.getByText("Please don't build from this yet.")).toBeVisible();
  await noOverflow(page);
  expect(errors).toEqual([]);
});
