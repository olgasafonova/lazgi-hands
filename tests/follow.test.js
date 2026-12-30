import assert from 'node:assert/strict';
import { test } from 'node:test';
import { follow } from '../src/visuals/follow.js';

const frame = { width: 480, height: 640 };
const hand = (x) => ({ hands: [{ side: 'left', landmarks: [{ x, y: 0 }] }], arms: null, frame });
const leftX = (results) => results.hands[0].landmarks[0].x;
const nothing = { hands: [], arms: null, frame };

test('a hand that just appeared is drawn where it is', () => {
  assert.equal(leftX(follow(nothing, hand(1), 1)), 1);
});

test('a hand glides to its new place and arrives', () => {
  const next = leftX(follow(hand(0), hand(1), 1));
  assert.ok(next > 0 && next < 1);
  assert.ok(leftX(follow(hand(0), hand(1), 30)) > 0.99);
});

test('speed does not depend on how often the screen is drawn', () => {
  const twoSmallSteps = follow(follow(hand(0), hand(1), 1), hand(1), 1);
  assert.ok(Math.abs(leftX(twoSmallSteps) - leftX(follow(hand(0), hand(1), 2))) < 1e-9);
});

test('a hand that left the picture is no longer drawn', () => {
  assert.deepEqual(follow(hand(0), nothing, 1), nothing);
});
