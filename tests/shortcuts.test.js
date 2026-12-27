import assert from 'node:assert/strict';
import { test } from 'node:test';
import { actionFor } from '../src/ui/shortcuts.js';

const page = { closest: () => null };
const button = { closest: () => ({}) };

test('keys map to actions, in either case', () => {
  assert.equal(actionFor({ key: '1', target: page }), 'watch');
  assert.equal(actionFor({ key: 'P', target: page }), 'perform');
  assert.equal(actionFor({ key: ' ', target: page }), 'toggleMode');
  assert.equal(actionFor({ key: 'x', target: page }), undefined);
});

test('browser shortcuts such as Cmd+S are left alone', () => {
  assert.equal(actionFor({ key: 's', metaKey: true, target: page }), undefined);
});

test('Space on a focused button presses that button only', () => {
  assert.equal(actionFor({ key: ' ', target: button }), undefined);
});
