import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseResults } from '../src/tracking/results.js';

const frame = { width: 480, height: 640 };
const nothing = { landmarks: [], handedness: [], poseLandmarks: null, frame };
const label = (categoryName) => [{ categoryName }];
const handAt = (x) => [{ x, y: 0.5 }]; // only the wrist matters here
const poseWithWrists = (left, right) => {
  const pose = Array.from({ length: 33 }, () => ({ x: 0, y: 0 }));
  pose[15] = { x: left, y: 0.5 };
  pose[16] = { x: right, y: 0.5 };
  return pose;
};

test('missing hands and pose give an empty result', () => {
  assert.deepEqual(parseResults(nothing), { hands: [], arms: null, frame });
});

test('arms use the MediaPipe pose landmark numbers', () => {
  const poseLandmarks = Array.from({ length: 33 }, (_, index) => index);
  const { arms } = parseResults({ ...nothing, poseLandmarks });
  assert.deepEqual(arms.left, { shoulder: 11, elbow: 13, wrist: 15 });
  assert.deepEqual(arms.right, { shoulder: 12, elbow: 14, wrist: 16 });
});

test('hands go to the nearest arm, even when the model labels them wrong', () => {
  const [a, b] = [handAt(0.2), handAt(0.8)];
  const { hands } = parseResults({
    ...nothing,
    landmarks: [a, b],
    handedness: [label('Left'), label('Left')],
    poseLandmarks: poseWithWrists(0.8, 0.2)
  });
  assert.deepEqual(hands, [{ side: 'left', landmarks: b }, { side: 'right', landmarks: a }]);
});

test('one hand found twice is drawn once', () => {
  const [near, far] = [handAt(0.79), handAt(0.7)];
  const { hands } = parseResults({
    ...nothing,
    landmarks: [far, near],
    handedness: [label('Left'), label('Right')],
    poseLandmarks: poseWithWrists(0.8, 0.2)
  });
  assert.deepEqual(hands, [{ side: 'left', landmarks: near }]);
});

test('without arms in view the model labels decide', () => {
  const hand = handAt(0.5);
  const { hands } = parseResults({ ...nothing, landmarks: [hand], handedness: [label('Right')] });
  assert.deepEqual(hands, [{ side: 'right', landmarks: hand }]);
});
