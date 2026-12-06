import { test, expect } from '@playwright/test';

test('difference explorer deep links, round trips through related pairs, and opens the precise studio', async ({ page }) => {
  await page.goto('/labs.html?a=417&b=396#difference-explorer');
  const lab = page.locator('#difference-explorer');
  await expect(lab.locator('#differenceEquation')).toHaveText('417 − 396 = 21 Hz');
  await expect(lab.getByRole('link', { name: 'Listen to the 21 Hz family' })).toHaveAttribute('href', '/frequency.html?track=diff21');
  await expect(lab.locator('#differenceFamilySummary')).toContainText('17 positive differences across 36 unordered pairs');
  await lab.getByRole('button', { name: '111 Hz difference, 6 pairs', exact: true }).click();
  await expect(lab.locator('#differenceEquation')).toHaveText('285 − 174 = 111 Hz');
  await lab.getByRole('button', { name: 'Select 417 and 528 Hz anchors', exact: true }).click();
  await expect(lab.locator('#differenceEquation')).toHaveText('528 − 417 = 111 Hz');
  await expect(page).toHaveURL(/a=417&b=528#difference-explorer$/);
  await page.reload();
  await expect(lab.getByLabel('Anchor A', { exact: true })).toHaveValue('417');
  await expect(lab.getByLabel('Anchor B', { exact: true })).toHaveValue('528');
  await expect(lab.getByRole('button', { name: 'Select 417 and 528 Hz anchors', exact: true })).toHaveAttribute('aria-pressed', 'true');

  await lab.getByLabel('Anchor B', { exact: true }).selectOption('741');
  await expect(lab.locator('#differenceEquation')).toHaveText('741 − 417 = 324 Hz');
  const fits = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
  expect(fits).toBe(true);
  await lab.getByRole('link', { name: 'Listen to the 324 Hz family' }).click();
  await expect(page).toHaveURL(/frequency\.html\?track=diff324$/);
});
