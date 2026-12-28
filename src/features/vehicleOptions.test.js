import test from 'node:test';
import assert from 'node:assert/strict';
import { createVehicleDraft, getBodyOptions, selectVehicleType, VEHICLE_COLORS } from './vehicleOptions.js';

const emptyDraft = {
  type: 'car', brand: '', line: '', year: '', body: '', color: '', nickname: '',
};

test('new and legacy vehicles start with a complete draft and no invented profile details', () => {
  assert.deepEqual(createVehicleDraft(), emptyDraft);
  assert.deepEqual(createVehicleDraft(null), emptyDraft);
});

test('editing copies only the form fields and leaves missing optional values blank', () => {
  assert.deepEqual(createVehicleDraft({
    type: 'motorcycle', brand: 'Honda', year: '2024', body: 'naked', color: '#187346', ownerId: 'owner',
  }), {
    ...emptyDraft, type: 'motorcycle', brand: 'Honda', year: '2024', body: 'naked', color: '#187346',
  });
});

test('the optional body choices are specific to each vehicle type', () => {
  assert.deepEqual(getBodyOptions('car').map(({ value }) => value), [
    'sedan', 'hatchback', 'suv', 'pickup', 'sport', 'van',
  ]);
  assert.deepEqual(getBodyOptions('motorcycle').map(({ value }) => value), [
    'sport', 'naked', 'scooter', 'dual', 'touring', 'cruiser',
  ]);
  assert.deepEqual(getBodyOptions(''), []);
});

test('switching vehicle type clears the previous body without changing the other inputs', () => {
  const car = { ...emptyDraft, brand: 'Honda', body: 'sedan', color: '#187346' };
  assert.deepEqual(selectVehicleType(car, 'car'), car);
  const motorcycle = selectVehicleType(car, 'motorcycle');
  assert.deepEqual(motorcycle, { ...car, type: 'motorcycle', body: '' });
  assert.deepEqual(selectVehicleType({ ...motorcycle, body: 'naked' }, 'car'), { ...car, body: '' });
  assert.equal(car.body, 'sedan');
});

test('the color palette offers multiple distinct, named six-digit hex colors', () => {
  assert.ok(VEHICLE_COLORS.length > 1);
  assert.equal(new Set(VEHICLE_COLORS.map(({ value }) => value)).size, VEHICLE_COLORS.length);
  assert.equal(new Set(VEHICLE_COLORS.map(({ label }) => label)).size, VEHICLE_COLORS.length);
  for (const { value, label } of VEHICLE_COLORS) {
    assert.match(value, /^#[0-9a-f]{6}$/);
    assert.ok(label.trim());
  }
});
