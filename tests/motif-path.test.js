import assert from 'node:assert/strict';
import { test } from 'node:test';
import { motifAt } from '../src/visuals/motif-path.js';

const START = { x: 100, y: 200, vx: 0.7, vy: -0.4, life: 1, decay: 0.012 };
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} is not ${expected}`);

/** One step of the original site (updateMedallions, commit 8eaf152). */
function originalStep(m) {
  m.x += m.vx;
  m.y += m.vy;
  m.vy += 0.02;
  m.life -= m.decay;
}

test('whole steps match the original site exactly', () => {
  const original = { ...START };
  for (let step = 1; step <= 60; step++) {
    originalStep(original);
    const { x, y, life } = motifAt(START, step);
    near(x, original.x);
    near(y, original.y);
    near(life, original.life);
  }
});

test('between two steps a motif is between the two places', () => {
  const [before, between, after] = [20, 20.5, 21].map((steps) => motifAt(START, steps));
  assert.ok(before.x < between.x && between.x < after.x);
  assert.ok(before.life > between.life && between.life > after.life);
});
