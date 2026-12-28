import test from 'node:test';
import assert from 'node:assert/strict';
import { palettes, resolvePalette } from './palette.js';

test('Nocturno starts in amber and rejects unknown preferences', () => {
  for (const value of [null, '', 'other', 'constructor']) assert.equal(resolvePalette(value), 'amber');
});

test('the five palette selections survive restoration', () => {
  assert.deepEqual(Object.values(palettes), ['Ámbar', 'Hielo', 'Coral', 'Jade', 'Violeta']);
  for (const key of Object.keys(palettes)) assert.equal(resolvePalette(key), key);
});
