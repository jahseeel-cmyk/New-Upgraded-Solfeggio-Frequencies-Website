import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
const { entries } = JSON.parse(readFileSync(new URL('../../catalog.json', import.meta.url), 'utf8'));
const videos = ['g174', 'g285', 'g396', 'g417', 'g528', 'g639', 'g741', 'g852', 'g963'];

async function studio(page, id = 'g528') {
  await page.goto(`/frequency.html?track=${id}`);
  await expect(page.locator('#wav')).toHaveAttribute('href', /^blob:/);
  await expect.poll(() => page.locator('#nativeAudio').evaluate(a => a.readyState)).toBeGreaterThanOrEqual(2);
}
async function modelTime(page) {
  const text = await page.locator('#geometryStats').textContent();
  return Number(text.match(/t = ([\d.]+)/)[1]);
}

// Cover each route without replacing the browser's audio/canvas APIs with mocks.
for (const entry of entries) {
  test(`studio route ${entry.id}`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await studio(page, entry.id);
    await expect(page.locator('#detailTitle')).toHaveText(entry.name);
    await expect(page.locator('#detailGroup')).toContainText(entry.group);
    await expect(page.locator('#frequencyNotes')).toContainText('Evidence, assumptions & limitations');
    await expect(page.locator('#trackMap')).toHaveAttribute('href', `/map.html?focus=${encodeURIComponent("frequency:" + entry.id)}`);
    expect(await page.locator('#nativeAudio').evaluate(a => a.duration)).toBeCloseTo(20, 2);
    expect(await page.locator('#wave').evaluate(c => c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some(v => v !== 0))).toBe(true);
    expect(await page.locator('#orbit').evaluate(c => c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some(v => v !== 0))).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(errors).toEqual([]);
  });
}

test('native WAV plays, downloads, seeks and synchronizes geometry', async ({ page }) => {
  await studio(page);
  await page.locator('#play').click();
  await expect.poll(() => page.locator('#nativeAudio').evaluate(a => a.currentTime)).toBeGreaterThan(.15);
  await expect(page.locator('#geometryStats')).toContainText('Audio time');
  await page.locator('#nativeAudio').evaluate(a => { a.pause(); a.currentTime = 3.5; });
  await expect(page.locator('#geometryStats')).toContainText('3.50000 s');
  for (const ms of ['4', '12', '24', '48']) {
    await page.locator('#geometryWindow').selectOption(ms);
    await expect(page.locator('#geometryStats')).toContainText(`${ms} ms window`);
    await expect(page.locator('#wave')).toHaveAttribute('aria-label', new RegExp(`${ms} millisecond`));
  }
  const downloaded = page.waitForEvent('download');
  await page.locator('#wav').click();
  const download = await downloaded;
  expect(download.suggestedFilename()).toBe('GENESIS_g528.wav');
  const bytes = readFileSync(await download.path());
  expect(bytes.toString('ascii', 0, 4)).toBe('RIFF');
  expect(bytes.length).toBe(1_920_044);
  await page.locator('#stop').click();
  expect(await page.locator('#nativeAudio').evaluate(a => a.paused && a.currentTime === 0)).toBe(true);
});

test('phase edit and immediate native play use the new WAV', async ({ page }) => {
  await studio(page);
  const before = await page.locator('#wave').evaluate(c => c.toDataURL());
  const result = await page.evaluate(async () => {
    const audio = document.querySelector('#nativeAudio'), phase = document.querySelector('#phase');
    const old = audio.src;
    phase.value = '90'; phase.dispatchEvent(new Event('input', { bubbles: true }));
    // Dispatch play immediately, within the phase input's debounce interval.
    try { await audio.play(); } catch (e) { if (e.name !== 'AbortError') throw e; }
    return { old, next: audio.src };
  });
  expect(result.next).not.toBe(result.old);
  await expect(page.locator('#closure')).toContainText('90°');
  await expect.poll(() => page.locator('#nativeAudio').evaluate(a => a.currentTime)).toBeGreaterThan(.1);
  await expect(page.locator('#geometryStats')).toContainText('Audio time');
  expect(await page.locator('#wave').evaluate(c => c.toDataURL())).not.toBe(before);
  const samples = await page.locator('#nativeAudio').evaluate(async a => {
    const pcm = new DataView(await (await fetch(a.src)).arrayBuffer());
    const f = window.GENESIS_DATA.entries.find(e => e.id === 'g528').tones;
    return [24000, 24001, 24013, 24837].map(n => ({
      actual: pcm.getInt16(44 + n * 2, true),
      expected: Math.round(32767 * .28 * f.reduce((sum, hz, i) => sum + Math.sin(2 * Math.PI * hz * n / 48000 + (i === 2 ? Math.PI / 2 : 0)), 0) / f.length)
    }));
  });
  for (const sample of samples) expect(Math.abs(sample.actual - sample.expected)).toBeLessThanOrEqual(1);
});

test('slow preview pauses, resumes and changes one common speed continuously', async ({ page }) => {
  await studio(page);
  await page.locator('#geometryPreview').click();
  await expect.poll(() => modelTime(page)).toBeGreaterThan(.001);
  await page.locator('#geometryPreview').click();
  const paused = await modelTime(page);
  await page.waitForTimeout(150);
  expect(await modelTime(page)).toBe(paused);
  await page.locator('#geometryPreview').click();
  await expect.poll(() => modelTime(page)).toBeGreaterThan(paused);
  const beforeSpeed = await modelTime(page);
  await page.locator('#geometrySpeed').selectOption('0.25');
  const afterSpeed = await modelTime(page);
  expect(afterSpeed).toBeGreaterThanOrEqual(beforeSpeed);
  expect(afterSpeed - beforeSpeed).toBeLessThan(.01);
});

for (const id of videos) {
  test(`replacement video ${id} plays, moves and downloads`, async ({ page, request }) => {
    await studio(page, id);
    const video = page.locator('#trackVideo');
    await expect(video).toHaveAttribute('src', new RegExp(`^/media/${id}\\.mp4\\?v=[a-f0-9]{12}$`));
    await expect(video).toHaveAttribute('playsinline', '');
    // Approach the player and request playback; preload=metadata need not decode a frame.
    await video.scrollIntoViewIfNeeded();
    await video.evaluate(v => v.play());
    await expect.poll(() => video.evaluate(v => v.readyState)).toBeGreaterThanOrEqual(2);
    expect(await video.evaluate(v => v.duration)).toBeCloseTo(20, 1);
    expect(await video.evaluate(v => v.canPlayType('video/mp4; codecs="avc1.640028, mp4a.40.2"'))).not.toBe('');
    await video.evaluate(v => v.play());
    await expect.poll(() => video.evaluate(v => v.currentTime)).toBeGreaterThan(.15);
    const frame = () => video.evaluate(v => { const c = document.createElement('canvas'); c.width = 120; c.height = 120; c.getContext('2d').drawImage(v, 0, 0, 120, 120); return c.toDataURL(); });
    const first = await frame();
    await expect.poll(frame).not.toBe(first);
    await page.locator('#play').click();
    await expect.poll(() => video.evaluate(v => v.paused)).toBe(true);
    await video.evaluate(v => v.play());
    await expect.poll(() => page.locator('#nativeAudio').evaluate(a => a.paused)).toBe(true);
    const url = await page.locator('#videoDownload').getAttribute('href');
    const response = await request.get(url, { headers: { Range: 'bytes=0-1023' } });
    expect(response.status()).toBe(206);
    expect((await response.body()).length).toBe(1024);
    expect(response.headers()['content-range']).toMatch(/^bytes 0-1023\//);
    const pending = page.waitForEvent('download');
    await page.locator('#videoDownload').click();
    const download = await pending;
    expect(download.suggestedFilename()).toBe(`${id}.mp4`);
    expect(readFileSync(await download.path()).length).toBeGreaterThan(1_000_000);
  });
}

test('connected map and library links retain the selected frequency', async ({ page, isMobile }) => {
  await studio(page);
  await page.locator('#trackMap').click();
  await expect(page).toHaveURL(/map\.html\?focus=frequency%3Ag528/);
  await page.goto('/frequencies.html');
  await page.locator('#search').fill('528');
  await page.locator('a[href="/frequency.html?track=g528"]').click();
  await expect(page.locator('#detailTitle')).toHaveText('528 · Integration');
  if (isMobile) {
    await page.locator('#navToggle').click();
    await expect(page.locator('#navToggle')).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#siteNav')).toBeVisible();
  }
});
