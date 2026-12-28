import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CATEGORY_FUEL } from '../utils/constants.js';
import { getDashboardMetricDisplays } from './dashboardMetrics.js';

const distance = (km) => `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(km)} km`;
const efficiency = (rate) => `${new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(rate)} km/gal`;
const fill = (date, odometer, gallons) => ({ category: CATEGORY_FUEL, date, odometer, gallons, amount: 50 });

test('uses the most recent valid dated odometer across expense categories, not the highest reading', () => {
  const expenses = [
    { date: '2026-01-20', odometer: '  ' },
    { date: '2026-02-29', odometer: 18000 },
    { date: '2025-09-01', odometer: 17000 },
    { date: '2026-01-23', odometer: -1 },
    { date: '2026-01-22', odometer: Infinity },
    { date: '2026-01-21', odometer: true },
    { odometer: 19000 },
    { date: '2026-01-02', odometer: '12345', category: 'Lavado' },
    { date: '2025-12-31', odometer: 14500, category: CATEGORY_FUEL },
  ];

  assert.equal(getDashboardMetricDisplays(expenses, false).odometer, distance(12345));
});

test('displays a recorded zero odometer instead of treating it as missing', () => {
  assert.equal(getDashboardMetricDisplays([{ date: '2026-01-01', odometer: 0 }], false).odometer, distance(0));
});

test('uses the weighted all-history fuel average without mutating the supplied records', () => {
  const expenses = Object.freeze([
    Object.freeze(fill('2025-10-01', 1500, 20)),
    Object.freeze(fill('2025-01-01', '1000', '10')),
    Object.freeze(fill('2025-07-01', 1300, '10')),
    Object.freeze({ date: '2026-01-01', odometer: 1800, gallons: 5, category: 'Lavado' }),
    Object.freeze(fill(undefined, 1800, 5)),
    Object.freeze(fill('2025-13-01', 1800, 5)),
    Object.freeze(fill('2025-12-01', 1700, Infinity)),
    Object.freeze(fill('2025-11-01', 1600, 0)),
  ]);

  assert.deepEqual(getDashboardMetricDisplays(expenses, false), {
    odometer: distance(1800),
    efficiency: efficiency(500 / 30),
  });
});

test('shows distinct missing states for no readings and for fuel stops with no usable interval', () => {
  assert.deepEqual(getDashboardMetricDisplays([], false), {
    odometer: 'Sin registro',
    efficiency: 'Datos insuficientes',
  });
  assert.deepEqual(getDashboardMetricDisplays([fill('2025-01-01', 1000, 10)], false), {
    odometer: distance(1000),
    efficiency: 'Datos insuficientes',
  });
  assert.deepEqual(getDashboardMetricDisplays([fill('2025-01-01', 1000, 10), fill('2025-02-01', 1000, 10)], false), {
    odometer: distance(1000),
    efficiency: 'Datos insuficientes',
  });
});

test('shows loading rather than displaying any retained expense metrics', () => {
  const expenses = [fill('2025-01-01', 1000, 10), fill('2025-02-01', 1300, 10)];
  assert.deepEqual(getDashboardMetricDisplays(expenses, true), {
    odometer: 'Cargando…',
    efficiency: 'Cargando…',
  });
});
