import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseResults } from '../src/tracking/results.js';

const image = { width: 640, height: 480 };

test('missing hands and pose give an empty result', () => {
  assert.deepEqual(parseResults({ image }), { hands: [], arms: null, frame: image });
});

test('arms use the MediaPipe pose landmark numbers', () => {
  const pose = Array.from({ length: 33 }, (_, index) => index);
  const { arms } = parseResults({ image, poseLandmarks: pose });
  assert.deepEqual(arms.left, { shoulder: 11, elbow: 13, wrist: 15 });
  assert.deepEqual(arms.right, { shoulder: 12, elbow: 14, wrist: 16 });
});
