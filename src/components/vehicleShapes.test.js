import assert from 'node:assert/strict';
import test from 'node:test';
import { selectVehicleDrawing } from './vehicleShapes.js';

const bodies = {
  car: ['sedan', 'hatchback', 'suv', 'pickup', 'sport', 'van'],
  motorcycle: ['sport', 'naked', 'scooter', 'dual', 'touring', 'cruiser'],
};

test('selects a distinct painted silhouette for every supported body and type', () => {
  const outlines = new Set();
  for (const [type, options] of Object.entries(bodies)) {
    for (const body of options) {
      const { shape, paint } = selectVehicleDrawing({ type, body, color: '#A13B2C' });
      assert.ok(shape?.outline.startsWith('M'), `${type}/${body} has an outline`);
      assert.ok(!outlines.has(shape.outline), `${type}/${body} has its own outline`);
      assert.equal(paint, '#A13B2C');
      outlines.add(shape.outline);
    }
  }
});

test('preserves the legacy car for absent profiles and unspecified car bodies', () => {
  assert.deepEqual(selectVehicleDrawing(), { shape: null, paint: undefined });
  assert.deepEqual(selectVehicleDrawing(null), { shape: null, paint: undefined });
  assert.deepEqual(selectVehicleDrawing({ type: 'car', body: '', color: '#2563eb' }), {
    shape: null,
    paint: '#2563eb',
  });
});

test('uses a motorcycle silhouette without a selected body', () => {
  const { shape } = selectVehicleDrawing({ type: 'motorcycle', body: 'naked' });
  assert.ok(shape);
  assert.equal(selectVehicleDrawing({ type: 'motorcycle', body: '' }).shape, shape);
  assert.equal(selectVehicleDrawing({ type: 'motorcycle' }).shape, shape);
});

test('falls back safely when older data contains unsupported bodies or colors', () => {
  const motorcycleDefault = selectVehicleDrawing({ type: 'motorcycle' }).shape;
  assert.deepEqual(selectVehicleDrawing({ type: 'motorcycle', body: 'sedan', color: '#fff' }), {
    shape: motorcycleDefault,
    paint: undefined,
  });
  assert.deepEqual(selectVehicleDrawing({ type: 'car', body: 'toString', color: 'url(#other)' }), {
    shape: null,
    paint: undefined,
  });
  assert.deepEqual(selectVehicleDrawing({ body: 'sport', color: '#2563eb' }), {
    shape: null,
    paint: '#2563eb',
  });
});
