import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describeChange, formatValue } from '../lib/performance-format.ts';

const read = (file) => JSON.parse(readFileSync(new URL(`../lib/${file}`, import.meta.url), 'utf8'));
const { environment, measurements, fileCounts, repeatRun } = read('performance-data.json');
const releases = read('changelog-data.json').releases.map(({ version }) => version);

test('values are written in the unit a reader expects', () => {
  assert.equal(formatValue(18.6, 'ms'), '18.6 ms');
  assert.equal(formatValue(237, 'ms'), '237 ms');
  assert.equal(formatValue(11000, 'ms'), '11 s');
  assert.equal(formatValue(1250, 'ms'), '1.3 s');
  assert.equal(formatValue(0, 'requests'), '0 requests');
  assert.equal(formatValue(1, 'requests'), '1 request');
});

test('a change is described the way it went', () => {
  assert.equal(describeChange(237, 73, 'ms'), '3.2× faster');
  assert.equal(describeChange(11000, 3, 'ms'), '3,700× faster');
  assert.equal(describeChange(18.6, 18.4, 'ms'), 'No change');
  assert.equal(describeChange(18.4, 18.6, 'ms'), 'No change');
  assert.equal(describeChange(6, 26, 'ms'), '4.3× slower');
  assert.equal(describeChange(3, 0, 'requests'), '3 fewer');
  assert.equal(describeChange(0, 1, 'requests'), '1 more');
  assert.equal(describeChange(2, 2, 'requests'), 'No change');
});

test('every measurement is either empty or complete', () => {
  for (const { id, unit, before, after, baseline, release } of measurements) {
    assert.ok(['ms', 'requests'].includes(unit), `${id}: unknown unit ${unit}`);
    if (before === null && after === null) {
      assert.equal(release, null, `${id}: a release without numbers`);
      continue;
    }
    // A zero time would mean the clock was too coarse, not that the work was free.
    const least = unit === 'ms' ? Number.MIN_VALUE : 0;
    assert.ok(before >= least && after >= least, `${id}: needs both numbers`);
    assert.match(baseline ?? '', /^\d+\.\d+\.\d+$/, `${id}: the version "before" was measured on`);
    assert.ok(release === 'unreleased' || releases.includes(release), `${id}: ${release} is not in the changelog`);
  }
  for (const { files, before, after } of [...fileCounts, repeatRun]) {
    assert.equal(before === null, after === null, `${files} files: needs both numbers`);
  }
  for (const [key, value] of Object.entries(environment)) {
    assert.ok(value === null || value.trim(), `environment.${key} is blank`);
  }
});
