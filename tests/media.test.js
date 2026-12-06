import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';

const root = new URL('../', import.meta.url);
const read = path => fs.readFileSync(new URL(path, root));
const manifest = JSON.parse(read('media/visualizers.json'));

test('all nine replacement MP4s match the preserved Git blobs and byte counts', () => {
  assert.deepEqual(Object.keys(manifest).sort(), ['g174','g285','g396','g417','g528','g639','g741','g852','g963']);
  for (const [id, item] of Object.entries(manifest)) {
    assert.equal(item.path, `/media/${id}.mp4`);
    const bytes = read(item.path.slice(1));
    assert.equal(bytes.length, item.bytes, id);
    const hash = crypto.createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex');
    assert.equal(hash, item.gitBlob, id);
  }
});

test('studios use live geometry and WAV playback without loading archived recordings', () => {
  const studio = read('frequency.html').toString();
  assert.match(studio, /<canvas id="orbit"/);
  assert.match(studio, /<audio id="nativeAudio"/);
  for (const path of ['frequency.html', 'atlas.js']) {
    assert.doesNotMatch(read(path).toString(), /<video\b|\.mp4\b|trackVideo|videoPanel|static\.metricool\.com/i, path);
  }
});

test('media workflow validates without restoring or publishing campaign files', () => {
  assert.equal(fs.existsSync(new URL('.github/workflows/import-genesis-visualizers.yml', root)), false);
  const workflow = read('.github/workflows/validate-genesis-visualizers.yml').toString();
  assert.match(workflow, /contents: read/);
  assert.doesNotMatch(workflow, /contents: write|git push|git commit|static\.metricool\.com/);
});
