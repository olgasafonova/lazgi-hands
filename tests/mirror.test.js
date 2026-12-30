import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mirror } from '../src/visuals/mirror.js';

test('positions flip left to right, sides keep their names', () => {
  const point = { x: 0.25, y: 0.5 };
  const arm = { shoulder: point, elbow: point, wrist: point };
  const { hands, arms } = mirror({ hands: [{ side: 'left', landmarks: [point] }], arms: { left: arm, right: arm } });
  assert.deepEqual(hands, [{ side: 'left', landmarks: [{ x: 0.75, y: 0.5 }] }]);
  assert.deepEqual(arms.right.wrist, { x: 0.75, y: 0.5 });
});

test('nothing tracked stays nothing', () => {
  assert.deepEqual(mirror({ hands: [], arms: null }), { hands: [], arms: null });
});
