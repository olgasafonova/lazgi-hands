import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createModes } from '../src/modes.js';

/** Records every call as 'part.method', with a tracker start we control. */
function setup() {
  const calls = [];
  const recorder = (part, extra = {}) =>
    new Proxy(extra, {
      get: (own, method) => own[method] ?? ((...args) => void calls.push([`${part}.${method}`, ...args]))
    });
  const camera = Promise.withResolvers();
  const modes = createModes({
    stage: recorder('stage'),
    view: recorder('view'),
    sound: recorder('sound'),
    tracker: recorder('tracker', { start: () => camera.promise }),
    lesson: { currentTime: 0, play: async () => {}, pause: () => {} }
  });
  const names = () => calls.map(([name]) => name);
  const lastSound = () => calls.findLast(([name]) => name === 'sound.setPlaying')[1];
  return { modes, camera, names, lastSound };
}

test('perform starts tracking once the camera is ready', async () => {
  const { modes, camera, names } = setup();
  const performing = modes.perform();
  assert.ok(!names().includes('tracker.resume'));
  camera.resolve();
  await performing;
  assert.ok(names().includes('tracker.resume'));
});

test('going back to watch while the camera starts keeps tracking off', async () => {
  const { modes, camera, names } = setup();
  const performing = modes.perform();
  modes.watch();
  camera.resolve();
  await performing;
  assert.ok(!names().includes('tracker.resume'));
});

test('a refused camera shows an error', async () => {
  const { modes, camera, names } = setup();
  const performing = modes.perform();
  camera.reject(new Error('no camera'));
  await performing;
  assert.ok(names().includes('view.showError'));
});

test('sound plays only in perform mode', () => {
  const { modes, lastSound } = setup();
  modes.toggleSound();
  assert.equal(lastSound(), false);
  modes.perform();
  assert.equal(lastSound(), true);
  modes.watch();
  assert.equal(lastSound(), false);
});
