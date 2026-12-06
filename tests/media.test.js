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

test('studio media associations preserve local cache-versioned replacements', () => {
  const source = read('atlas.js').toString();
  const embedded = source.match(/const media=(\{[^\n]+\});/);
  assert.ok(embedded, 'studio media manifest');
  assert.deepEqual(JSON.parse(embedded[1]), manifest);
  assert.match(source, /m\.path\+"\?v="\+m\.gitBlob\.slice\(0,12\)/);
  assert.match(source, /dl\.download=x\.id\+"\.mp4"/);
  assert.doesNotMatch(source, /static\.metricool\.com/);
});

test('media workflow validates without restoring or publishing campaign files', () => {
  assert.equal(fs.existsSync(new URL('.github/workflows/import-genesis-visualizers.yml', root)), false);
  const workflow = read('.github/workflows/validate-genesis-visualizers.yml').toString();
  assert.match(workflow, /contents: read/);
  assert.doesNotMatch(workflow, /contents: write|git push|git commit|static\.metricool\.com/);
});
