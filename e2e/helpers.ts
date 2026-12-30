import { expect, type Page } from '@playwright/test';

export const canvas = (page: Page) => page.locator('.stage canvas');

export function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

/** Opens the designer and waits until the coop has been drawn. */
export async function openDesign(page: Page, query = '') {
  const errors = watchErrors(page);
  await page.goto(`design/${query}`);
  await expect(canvas(page)).toBeVisible();
  await expect.poll(async () => (await canvas(page).screenshot()).length).toBeGreaterThan(15_000);
  return errors;
}

/** Opens the plan and waits until its buttons and fields work. */
export async function openPlan(page: Page, query = '') {
  await page.goto(`plan/${query}`);
  await expect(page.getByText(/This design: http/)).toBeAttached();
}

/** Runs an action and checks that the 3D picture changes because of it. */
export async function changesPicture(page: Page, action: () => Promise<unknown>) {
  const before = await canvas(page).screenshot();
  await action();
  await expect.poll(async () => before.equals(await canvas(page).screenshot())).toBe(false);
}

export async function noOverflow(page: Page) {
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(extra).toBeLessThanOrEqual(0);
}
