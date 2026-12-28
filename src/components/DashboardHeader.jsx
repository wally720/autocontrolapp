// src/components/DashboardHeader.jsx
import { useContext, useMemo } from 'react';
import VehicleContext from '../context/VehicleContext';
import { vehicleDisplayName } from '../features/garage';
import { useExpenses } from '../hooks/useExpenses';
import { formatCurrency } from '../features/ExpenseHistory';
import { isValidDateString } from '../utils/validationUtils';
import { Link } from 'react-router-dom';
import VehicleDrawing from './VehicleDrawing';
import './DashboardHeader.css';

const DashboardHeader = () => {
  const { expenses, loading } = useExpenses();
  const { selectedVehicle, vehicleDetails } = useContext(VehicleContext);
  const profile = vehicleDetails.get(selectedVehicle)?.profile;
  const vehicleName = vehicleDisplayName(selectedVehicle, profile);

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
      <div>
        <h2 id="dashboard-header-title" aria-label={`Gasto de ${currentMonthName}`}>{currentMonthName}</h2>
        <strong aria-live="polite">{loading ? 'Calculando...' : formatCurrency(monthlyTotal)}</strong>
        <Link to="/reports?report=detail" aria-label="Ver detalle de reportes del mes anterior">
          <span>Mes anterior ›</span>
          {loading ? '...' : formatCurrency(prevMonthlyTotal)}
        </Link>
      </div>
      <figure className="dashboard-header__vehicle">
        {selectedVehicle && (
          <figcaption>
            <b>{vehicleName}</b>
            {(vehicleName !== selectedVehicle || profile?.year) && (
              <span>{[profile?.year, vehicleName !== selectedVehicle && selectedVehicle].filter(Boolean).join(' · ')}</span>
            )}
          </figcaption>
        )}
        <VehicleDrawing profile={profile} />
      </figure>
    </section>
  );
};

export default DashboardHeader;
