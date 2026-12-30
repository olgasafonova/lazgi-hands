import assert from 'node:assert/strict';
import { test } from 'node:test';
import { follow } from '../src/visuals/follow.js';

const hand = (x) => ({ hands: [{ side: 'left', landmarks: [{ x, y: 0 }] }], arms: null });
const leftX = (results) => results.hands[0].landmarks[0].x;
const nothing = { hands: [], arms: null };

test('a hand that just appeared is drawn where it is', () => {
  assert.equal(leftX(follow(nothing, hand(1), 1)), 1);
});

test('a hand glides to its new place and arrives', () => {
  const next = leftX(follow(hand(0), hand(1), 1));
  assert.ok(next > 0 && next < 1);
  assert.ok(leftX(follow(hand(0), hand(1), 30)) > 0.99);
});

test('a moving hand is followed faster than a nearly still one', () => {
  const covered = (distance) => leftX(follow(hand(0), hand(distance), 1)) / distance;
  assert.ok(covered(0.1) > 2 * covered(0.001));
});

test('speed does not depend on how often the screen is drawn', () => {
  const twoSmallSteps = follow(follow(hand(0), hand(1), 1), hand(1), 1);
  assert.ok(Math.abs(leftX(twoSmallSteps) - leftX(follow(hand(0), hand(1), 2))) < 1e-9);
});

test('a hand that left the picture is no longer drawn', () => {
  assert.deepEqual(follow(hand(0), nothing, 1), nothing);
});

const armAt = (x) => ({ shoulder: { x: 0, y: 0 }, elbow: { x: 0.1, y: 0 }, wrist: { x, y: 0 } });

test('an arm ends exactly at its hand, also while both are moving', () => {
  const tracked = { ...hand(0.5), arms: { left: armAt(0.4), right: armAt(0.9) } };
  const { hands, arms } = follow({ ...hand(0), arms: { left: armAt(0), right: armAt(0.9) } }, tracked, 1);
  assert.deepEqual(arms.left.wrist, hands[0].landmarks[0]);
  assert.equal(arms.right.wrist.x, 0.9); // no right hand in view: the arm model decides
});
