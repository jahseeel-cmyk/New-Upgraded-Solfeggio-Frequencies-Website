import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import '../symbols-data.js';

const data = JSON.parse(readFileSync(new URL('../catalog.json', import.meta.url), 'utf8'));
const { build, filter } = globalThis.GENESIS_SYMBOLS;
const symbols = build(data.entries);

test('symbol index represents all public glyph forms and resolves every source', () => {
  assert.equal(symbols.length, 35);
  assert.equal(new Set(symbols.map(({ id }) => id)).size, symbols.length);
  assert.equal(filter(symbols, 'letter', '').length, 22);
  assert.equal(filter(symbols, 'final', '').length, 5);
  assert.equal(filter(symbols, 'seal', '').length, 4);
  assert.equal(filter(symbols, 'geometry', '').length, 4);
  for (const symbol of symbols) {
    if (symbol.track) assert.equal(symbol.track, data.entries.find(entry => entry.id === symbol.id));
    const source = symbol.local || data.records.find(record => record.path === symbol.source)?.local;
    assert.ok(source, `${symbol.id} has an accessible summary`);
    const path = source.replace(/^\//, '').split('#')[0];
    assert.ok(existsSync(new URL(`../${path}`, import.meta.url)), path);
  }
});

test('glyph lookup accepts literal Hebrew, Unicode code and filters', () => {
  assert.deepEqual(filter(symbols, 'final', 'ך').map(({ id }) => id), ['glyph22']);
  assert.deepEqual(filter(symbols, '', 'u+05DA').map(({ id }) => id), ['glyph22']);
  assert.deepEqual(filter(symbols, '', ' final  kaf ').map(({ id }) => id), ['glyph22']);
  assert.deepEqual(filter(symbols, 'letter', 'final kaf'), []);
});

test('public fundamental and contrast values stay distinct and preserve rounded ties', () => {
  const [gimel, vav] = ['glyph2', 'glyph5'].map(id => symbols.find(symbol => symbol.id === id));
  assert.equal(gimel.fundamental, gimel.track.tones[0]);
  assert.equal(gimel.fundamental, vav.fundamental);
  assert.equal(gimel.contrast, 435.111);
  assert.equal(gimel.contrast, vav.contrast);
  assert.notEqual(gimel.fundamental, gimel.contrast);
});
