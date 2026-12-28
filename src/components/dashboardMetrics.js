import { calculateEfficiency } from '../features/Reports/fuelUtils.js';
import { CATEGORY_FUEL } from '../utils/constants.js';
import { formatOdometerDisplay } from '../utils/expenseDisplayUtils.js';
import { isValidDateString } from '../utils/validationUtils.js';

const rateFormat = new Intl.NumberFormat(undefined, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function readNumber(value) {
  if (typeof value === 'number') return value;
  if (typeof value === 'string' && value.trim()) return Number(value);
  return NaN;
}

function isCalendarDate(value) {
  if (!isValidDateString(value)) return false;
  const date = new Date(value);
  // ISO parsing can normalize an impossible day into the following month.
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function getDashboardMetricDisplays(expenses, loading) {
  if (loading) return { odometer: 'Cargando…', efficiency: 'Cargando…' };

  let latestDate = '';
  let latestOdometer = null;
  const fuelStops = [];

  for (const expense of expenses) {
    const { date, category } = expense;
    const odometer = readNumber(expense.odometer);
    if (!Number.isFinite(odometer) || odometer < 0 || !isCalendarDate(date)) continue;

    // Keep the first reading on tied dates; expenses have day, not time, precision.
    if (date > latestDate) {
      latestDate = date;
      latestOdometer = odometer;
    }

    if (category === CATEGORY_FUEL) {
      const gallons = readNumber(expense.gallons);
      if (Number.isFinite(gallons) && gallons > 0) {
        fuelStops.push({ ...expense, odometer, gallons });
      }
    }
  }

  const { averages: { avgEfficiency } } = calculateEfficiency(fuelStops);

  return {
    odometer: formatOdometerDisplay(latestOdometer) ?? 'Sin registro',
    efficiency: Number.isFinite(avgEfficiency) && avgEfficiency > 0
      ? `${rateFormat.format(avgEfficiency)} km/gal`
      : 'Datos insuficientes',
  };
}
