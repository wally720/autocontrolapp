// src/features/Reports/MaintenanceLog.jsx
import { formatCurrency } from '../ExpenseHistory';
import { CATEGORY_MAINTENANCE, CATEGORY_TIRES } from '../../utils/constants';
import ReportTable from './ReportTable';

const MAINTENANCE_CATEGORIES = [CATEGORY_MAINTENANCE, CATEGORY_TIRES];

const formatMaintenanceDate = (expense) => expense?.date || 'Sin fecha';
const formatMaintenanceNotes = (notes) => {
  const value = typeof notes === 'string' ? notes.trim() : '';

  return value || '—';
};

const MaintenanceLog = ({ expenses: reportExpenses }) => {

  const maintenanceExpenses = reportExpenses
    .filter(e => MAINTENANCE_CATEGORIES.includes(e.category))
    .sort((a, b) => new Date(b.date) - new Date(a.date));
  const totalSpent = maintenanceExpenses.reduce((sum, expense) => sum + (Number(expense.amount) || 0), 0);
  const lastMaintenance = maintenanceExpenses.find(expense => expense.category === CATEGORY_MAINTENANCE);
  const lastTires = maintenanceExpenses.find(expense => expense.category === CATEGORY_TIRES);
  const latestOdometer = maintenanceExpenses
    .map(expense => Number(expense.odometer))
    .filter(value => Number.isFinite(value) && value > 0)
    .sort((a, b) => b - a)[0];

  if (maintenanceExpenses.length === 0) {
    return <p className="report-state">No hay gastos de mantenimiento ni llantas en el periodo. Probá con un rango más amplio.</p>;
  }

  return (
    <section className="report-panel">
      <dl className="reports-ledger" aria-label="Resumen de mantenimiento">
        <div><dt>Total gastado</dt><dd>{formatCurrency(totalSpent)}</dd></div>
        <div><dt>Eventos</dt><dd>{maintenanceExpenses.length}</dd></div>
        <div><dt>Último mantenimiento</dt><dd>{formatMaintenanceDate(lastMaintenance)}</dd></div>
        <div><dt>Últimas llantas</dt><dd>{formatMaintenanceDate(lastTires)}</dd></div>
        <div><dt>Odómetro más reciente</dt><dd>{latestOdometer ? `${latestOdometer.toLocaleString()} km` : 'No registrado'}</dd></div>
      </dl>
      <h3>Bitácora de mantenimiento y llantas</h3>
      <ReportTable label="Eventos de mantenimiento y llantas" className="report-table--maintenance"
        columns={[{ title: 'Categoría' }, { title: 'Fecha' }, { title: 'Odómetro' }, { title: 'Notas' }, { title: 'Monto', amount: true }]}
        rows={maintenanceExpenses.map(expense => ({ id: expense.id, cells: [
          expense.category, expense.date,
          expense.odometer ? `${Number(expense.odometer).toLocaleString()} km` : '—',
          formatMaintenanceNotes(expense.notes), formatCurrency(expense.amount)
        ] }))}
      />
    </section>
  );
};

export default MaintenanceLog;
