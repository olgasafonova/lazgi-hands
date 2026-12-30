import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Motifs } from '../src/visuals/motifs.js';

function createMotifs() {
  let built = 0;
  const motifs = new Motifs(() => ({ id: ++built, width: 10, height: 20 }));
  return { motifs, builtSprites: () => built };
}

test('motifs fade away', () => {
  const { motifs } = createMotifs();
  motifs.spawn([0, 0]);
  motifs.advance(10);
  assert.equal(motifs.count, 1);
  motifs.advance(200);
  assert.equal(motifs.count, 0);
});

test('the number on screen and the number of designs stay limited', () => {
  const { motifs, builtSprites } = createMotifs();
  for (let i = 0; i < 500; i++) {
    motifs.prepare();
    motifs.spawn([0, 0]);
  }
  assert.equal(motifs.count, 80);
  assert.equal(builtSprites(), 48);
});
