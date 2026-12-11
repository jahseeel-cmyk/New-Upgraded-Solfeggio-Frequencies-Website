import { expect, test } from '@playwright/test';

test('directory links the catalogs and recent research and their map node', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Browse the catalogs', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Explore the Genesis catalogs' })).toBeVisible();
  const directory = page.getByRole('navigation', { name: 'Genesis catalogs', exact: true });
  await expect(directory.getByRole('link')).toHaveCount(4);
  await expect(directory.getByRole('link', { name: /Browse frequencies/ })).toHaveAttribute('href', '/frequencies.html#library');
  await expect(directory.getByRole('link', { name: /Browse symbols/ })).toHaveAttribute('href', '/symbols.html');
  await expect(directory.getByRole('link', { name: /Browse research branches/ })).toHaveAttribute('href', '/branches.html');
  await page.getByRole('link', { name: 'Explore catalog connections in the knowledge map' }).click();
  await expect(page.locator('#mapTitle')).toHaveText('Catalogs');
});

test('frequency catalog compares exact values and restores a shared selection', async ({ page }) => {
  await page.goto('/frequencies.html?group=Genesis&sort=frequency#library');
  await expect(page.locator('#count')).toContainText('10 of 274');
  await expect(page.locator('#cards h3').first()).toHaveText('174 · Foundation');
  await page.getByRole('button', { name: 'Compare 174 · Foundation' }).click();
  await expect(page.locator('#compareStatus')).toContainText('One reference selected');
  await page.getByRole('button', { name: 'Compare 285 · Restoration' }).click();
  await page.getByRole('link', { name: 'View comparison', exact: true }).click();
  await expect(page.locator('#compareResult')).toContainText('111 Hz apart');
  await expect(page.getByRole('region', { name: 'Frequency and phase comparison table' })).toContainText('0 rad');
  const share = page.getByRole('link', { name: 'Link to this comparison' });
  await expect(share).toHaveAttribute('href', '/frequencies.html?a=g174&b=g285#comparison');
  await share.click();
  await page.reload();
  await expect(page.locator('#compareA')).toHaveValue('g174');
  await expect(page.locator('#compareB')).toHaveValue('g285');
  await expect(page.locator('#compareResult')).toContainText('111 Hz apart');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.locator('#compareB').selectOption('g174');
  await expect(page.locator('#compareStatus')).toHaveText('Choose two different references.');
  await expect(page.locator('#compareResult')).toBeHidden();
});
