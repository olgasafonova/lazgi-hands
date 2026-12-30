import assert from 'node:assert/strict';
import { test } from 'node:test';
import { StallWatch } from '../src/tracking/stall-watch.js';

function setup() {
  const stalls = [];
  const watch = new StallWatch((count) => stalls.push(count));
  const check = (times, hidden = false) => {
    for (let i = 0; i < times; i++) watch.check(hidden);
  };
  return { stalls, watch, check };
}

test('three silent seconds are a stall, and stalls in a row are counted', () => {
  const { stalls, check } = setup();
  check(2);
  assert.deepEqual(stalls, []);
  check(4);
  assert.deepEqual(stalls, [1, 2]);
});

test('an answer starts the count afresh', () => {
  const { stalls, watch, check } = setup();
  check(3);
  watch.answered();
  check(2);
  watch.answered();
  check(3);
  assert.deepEqual(stalls, [1, 1]);
});

test('a hidden page is not a stall', () => {
  const { stalls, check } = setup();
  check(2);
  check(10, true);
  check(2);
  assert.deepEqual(stalls, []);
});
