import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { buildDifferenceFamilies, differenceTriad } from '../difference-explorer.js';

const { entries } = JSON.parse(readFileSync(new URL('../catalog.json', import.meta.url), 'utf8'));
const { anchors, families } = buildDifferenceFamilies(entries);

test('all published pairs produce the audited 17 differences and matching studios', () => {
  assert.equal(anchors.length, 9);
  assert.equal(families.length, 17);
  assert.equal(families.reduce((count, family) => count + family.pairs.length, 0), 36);
  const pi111 = families.find(family => family.hz === 111);
  assert.equal(pi111.pairs.length, 6);
  assert.equal(pi111.studioId, 'pi111');
  const smallest = families[0];
  assert.equal(smallest.hz, 21);
  assert.deepEqual(smallest.pairs.map(pair => pair.map(anchor => anchor.hz)), [[396, 417]]);

  for (const family of families) {
    const reference = entries.find(entry => entry.id === family.studioId);
    assert.ok(reference, `Studio for ${family.hz} Hz`);
    const { numerators, denominator } = differenceTriad(family.hz);
    assert.equal(numerators[0] + numerators[1], numerators[2]);
    for (const [index, tone] of reference.tones.entries()) {
      assert.ok(Math.abs(numerators[index] / denominator - tone) < 1e-10, reference.id);
    }
  }
});

test('the 111 Hz family recurrence gives the integer cycles in the public audit', () => {
  const { periodSeconds, denominator, numerators } = differenceTriad(111);
  const cycles = numerators.map(numerator => numerator / denominator * periodSeconds);
  assert.ok(Math.abs(periodSeconds - 286.76576576576576) < 1e-12);
  for (const [index, count] of [31831, 34150, 65981].entries()) {
    assert.ok(Math.abs(cycles[index] - count) < 1e-10);
  }
});
