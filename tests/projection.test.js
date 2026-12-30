import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createProjection } from '../src/visuals/projection.js';

const camera = { width: 640, height: 480 };

test('the middle of the camera is the middle of the canvas', () => {
  const project = createProjection(camera, { width: 390, height: 844 });
  assert.deepEqual(project({ x: 0.5, y: 0.5 }), [195, 422]);
});

test('the picture is mirrored', () => {
  const project = createProjection(camera, camera);
  assert.deepEqual(project({ x: 0, y: 0 }), [640, 0]);
  assert.deepEqual(project({ x: 1, y: 1 }), [0, 480]);
});

test('both edges of the camera are on screen on a tall phone', () => {
  const project = createProjection(camera, { width: 390, height: 844 });
  assert.equal(project({ x: 1, y: 0 })[0], 0);
  assert.equal(project({ x: 0, y: 0 })[0], 390);
});

test('shapes are not stretched on a tall phone screen', () => {
  const project = createProjection(camera, { width: 390, height: 844 });
  const [left, top] = project({ x: 0.5, y: 0.5 });
  const [right] = project({ x: 0.5 - 64 / 640, y: 0.5 });
  const [, bottom] = project({ x: 0.5, y: 0.5 + 64 / 480 });
  assert.ok(Math.abs(right - left - (bottom - top)) < 1e-9);
});
