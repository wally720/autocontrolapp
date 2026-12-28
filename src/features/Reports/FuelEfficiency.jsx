// src/features/Reports/FuelEfficiency.jsx
import { formatCurrency } from '../ExpenseHistory';
import { calculateEfficiency } from './fuelUtils';
import ReportTable from './ReportTable';

const FuelEfficiency = ({ expenses: reportExpenses }) => {

  const { periods, averages } = calculateEfficiency(reportExpenses);

  if (periods.length === 0) {
    return <p className="report-state">Para medir el rendimiento hacen falta al menos dos cargas con odómetro y galones dentro del periodo.</p>;
  }

  return (
    <section className="report-panel">
      <dl className="reports-ledger" aria-label="Resumen de eficiencia">
        <div><dt>Rendimiento promedio</dt><dd>{averages.avgEfficiency.toFixed(2)} km/gal</dd></div>
        <div><dt>Costo promedio por km</dt><dd>{formatCurrency(averages.avgCostPerKm)}</dd></div>
      </dl>
      <h3>Tramos entre cargas</h3>
      <ReportTable label="Rendimiento entre cargas"
        columns={[
          { title: 'Tramo' }, { title: 'Distancia' }, { title: 'Galones usados' },
          { title: 'Rendimiento (km/gal)' }, { title: 'Costo por km', amount: true }
        ]}
        rows={periods.map(p => ({ id: p.id, cells: [
          p.period, `${p.kmTraveled.toLocaleString()} km`, p.gallonsUsed.toFixed(2),
          p.efficiency.toFixed(2), formatCurrency(p.costPerKm)
        ] }))}
      />
    </section>
  );
};

export default FuelEfficiency;
