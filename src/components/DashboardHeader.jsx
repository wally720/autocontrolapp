// src/components/DashboardHeader.jsx
import { useContext, useMemo } from 'react';
import VehicleContext from '../context/VehicleContext';
import { vehicleDisplayName } from '../features/garage';
import { useExpenses } from '../hooks/useExpenses';
import { formatCurrency } from '../features/ExpenseHistory';
import { isValidDateString } from '../utils/validationUtils';
import { Link } from 'react-router-dom';
import VehicleDrawing from './VehicleDrawing';
import { getDashboardMetricDisplays } from './dashboardMetrics';
import './DashboardHeader.css';

export const DashboardHeaderView = ({ expenses, loading, selectedVehicle, profile }) => {
  const vehicleName = selectedVehicle ? vehicleDisplayName(selectedVehicle, profile) : 'Sin vehículo seleccionado';
  const model = [profile?.brand, profile?.line].filter(Boolean).join(' ');
  const seen = new Set([vehicleName.trim().toLowerCase()]);
  const vehicleDetails = [model, profile?.year, selectedVehicle].filter((detail) => {
    if (!detail) return false;
    const key = String(detail).trim().toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  }).join(' · ');

  const { odometer, efficiency } = useMemo(
    () => getDashboardMetricDisplays(expenses, loading),
    [expenses, loading]
  );

  const currentMonthName = new Date().toLocaleString('es', { month: 'long', year: 'numeric' });

  const ahora = new Date();
  const mesActual = ahora.getMonth();
  const anioActual = ahora.getFullYear();

  const mesAnterior = mesActual === 0 ? 11 : mesActual - 1;
  const anioAnterior = mesActual === 0 ? anioActual - 1 : anioActual;

  const { monthlyTotal, prevMonthlyTotal } = useMemo(() => {
    let current = 0;
    let previous = 0;
    
    expenses.forEach((expense) => {
      // Validamos que la fecha existe y tiene el formato correcto antes de procesar
      if (!expense.date || !isValidDateString(expense.date)) {
        return;
      }

      // Dividimos la fecha "AAAA-MM-DD" manualmente para evitar desfases de zona horaria
      const parts = expense.date.split('-');
      const anio = parseInt(parts[0], 10);
      const mes = parseInt(parts[1], 10);
      
      // mes - 1 porque en JavaScript los meses van de 0 a 11
      if (anio === anioActual && (mes - 1) === mesActual) {
        current += expense.amount;
      } else if (anio === anioAnterior && (mes - 1) === mesAnterior) {
        previous += expense.amount;
      }
    });
    
    return { monthlyTotal: current, prevMonthlyTotal: previous };
  }, [expenses, mesActual, anioActual, mesAnterior, anioAnterior]);

  return (
    <section className="dashboard-header" aria-labelledby="dashboard-header-title">
      <div className="dashboard-header__spend">
        <h2 id="dashboard-header-title" aria-label={`Gasto de ${currentMonthName}`}>{currentMonthName}</h2>
        <strong aria-live="polite">{loading ? 'Calculando...' : formatCurrency(monthlyTotal)}</strong>
        <Link to="/reports?report=detail" aria-label="Ver detalle de reportes del mes anterior">
          <span>Mes anterior ›</span>
          {loading ? '...' : formatCurrency(prevMonthlyTotal)}
        </Link>
      </div>
      <figure className="dashboard-header__vehicle">
        <figcaption>
          <b>{vehicleName}</b>
          {selectedVehicle && vehicleDetails && <span>{vehicleDetails}</span>}
        </figcaption>
        <VehicleDrawing profile={profile} />
      </figure>
      <dl className="dashboard-header__metrics" aria-live="polite">
        <div>
          <dt>Último kilometraje</dt>
          <dd>{odometer}</dd>
        </div>
        <div>
          <dt>Rendimiento promedio</dt>
          <dd>{efficiency}</dd>
        </div>
      </dl>
    </section>
  );
};

const DashboardHeader = () => {
  const { expenses, loading } = useExpenses();
  const { selectedVehicle, vehicleDetails } = useContext(VehicleContext);
  const profile = vehicleDetails.get(selectedVehicle)?.profile;

  return <DashboardHeaderView {...{ expenses, loading, selectedVehicle, profile }} />;
};

export default DashboardHeader;
