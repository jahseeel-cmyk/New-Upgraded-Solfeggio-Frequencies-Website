import { test, expect } from '@playwright/test';

test('symbol deep links show glyph provenance and compare published pitches', async ({ page }) => {
  await page.goto('/symbols.html?symbol=glyph2');
  await expect(page.locator('#symbolTitle')).toHaveText('Gimel');
  await expect(page.locator('#symbolDrawing')).toContainText('U+05D2');
  await expect(page.getByRole('link', { name: 'Open listening studio' })).toHaveAttribute('href', '/frequency.html?track=glyph2');
  await page.getByLabel('Second glyph').selectOption('glyph5');
  await expect(page.locator('#symbolPitchBars')).toContainText('330.993 Hz');
  await expect(page.locator('#symbolDifference')).toContainText('0.000 Hz');
  await page.getByLabel('Pitch display').selectOption('contrast');
  await expect(page.locator('#symbolPitchBars')).toContainText('435.111 Hz');
  await expect(page.locator('#symbolPitchContext')).toContainText('artistic mapping');
});

test('symbol search, filters and graph geometry work without viewport overflow', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/symbols.html');
  await expect(page.locator('#symbolStatus')).toHaveText('35 symbols');
  await page.getByLabel('Symbol family').selectOption('final');
  await expect(page.locator('#symbolStatus')).toHaveText('5 symbols');
  await page.getByLabel('Find a symbol').fill('ך');
  await expect(page.locator('#symbolStatus')).toHaveText('1 symbol');
  await expect(page.locator('#symbolTitle')).toHaveText('Final Kaf');
  await expect(page.getByLabel('Second glyph')).toHaveValue('glyph10');
  await page.reload();
  await expect(page.getByLabel('Find a symbol')).toHaveValue('ך');
  await expect(page.locator('#symbolTitle')).toHaveText('Final Kaf');
  await page.getByRole('button', { name: 'Reset filters' }).click();
  await page.locator('[data-symbol="arch4"]').click();
  await expect(page).toHaveURL(/symbol=arch4#symbolDetail$/);
  await expect(page.locator('#symbolDrawing svg line')).toHaveCount(78);
  await expect(page.locator('#symbolDrawing svg circle')).toHaveCount(13);
  await page.getByLabel('Show connecting edges').uncheck();
  await expect(page.locator('#symbolDrawing svg g')).toBeHidden();
  await expect(page.locator('#symbolDrawing svg circle').first()).toBeVisible();
  await expect(page.locator('#symbolComparePanel')).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});
