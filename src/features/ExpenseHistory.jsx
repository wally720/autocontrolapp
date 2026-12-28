/* eslint-disable react-refresh/only-export-components -- formatCurrency ya es API compartida por reportes y dashboard. */
import { useState } from 'react';
import { useExpenses } from '../hooks/useExpenses';
import {
  FaChartBar, FaTrash, FaQuestionCircle, FaChevronDown
} from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { categoryIcons } from '../utils/categoryIcons';
import { getExpenseVehicleDetailDisplays } from '../utils/expenseDisplayUtils';
import { getExpenseFuelTypeDisplay } from '../utils/fuelTypeUtils';
import ConfirmModal from '../components/Modal/ConfirmModal';
import { useNotification } from '../context/NotificationContext';
import './ExpenseHistory.css';

export const formatCurrency = (value) => {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
    currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(value);
};

const ExpenseHistory = () => {
  const { expenses, loading, deleteExpense } = useExpenses();
  const { showNotification } = useNotification();
  const [currentPage, setCurrentPage] = useState(1);
  const [pendingDelete, setPendingDelete] = useState(null);
  const recordsPerPage = 10;

  const lastIndex = currentPage * recordsPerPage;
  const firstIndex = lastIndex - recordsPerPage;
  const currentRecords = expenses.slice(firstIndex, lastIndex);
  const nPages = Math.ceil(expenses.length / recordsPerPage);

  const prevPage = () => {
    if (currentPage !== 1) setCurrentPage(currentPage - 1);
  };
  const nextPage = () => {
    if (currentPage !== nPages) setCurrentPage(currentPage + 1);
  };

  const handleDelete = (id, amount) => {
    const formattedAmount = formatCurrency(amount);
    setPendingDelete({ id, formattedAmount });
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;

    const deleted = await deleteExpense(pendingDelete.id);

    if (deleted) {
      showNotification(`Gasto de ${pendingDelete.formattedAmount} eliminado correctamente.`, 'success');
    }

    setPendingDelete(null);
  };

  const cancelDelete = () => {
    setPendingDelete(null);
  };

  if (loading) return <div className="loading">Cargando historial...</div>;

  return (
    <div className="history-container">
      <ConfirmModal
        isOpen={Boolean(pendingDelete)}
        title="Eliminar gasto"
        message={pendingDelete ? `¿Estás seguro de que querés eliminar el gasto de ${pendingDelete.formattedAmount}?` : ''}
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
      />
      <div className="history-header">
        <div>
          <h2>Historial</h2>
          <small>{expenses.length} registros</small>
        </div>
        <Link to="/reports"><FaChartBar aria-hidden="true" /> Reportes</Link>
      </div>
      {!expenses.length && <p>No hay gastos registrados para este vehículo.</p>}
      {currentRecords.map(expense => {
        const vehicleDetails = getExpenseVehicleDetailDisplays(expense);
        const fuelType = getExpenseFuelTypeDisplay(expense);
        return (
          <details className="movement" key={expense.id}>
            <summary>
              <span aria-hidden="true">{categoryIcons[expense.category] || <FaQuestionCircle />}</span>
              <span>
                <strong>{expense.category}</strong>
                <small><time dateTime={expense.date}>{expense.date}</time>{fuelType && ` · ${fuelType.label}`}</small>
              </span>
              <strong>{formatCurrency(expense.amount)}</strong>
              <FaChevronDown aria-hidden="true" />
            </summary>
            <div className="movement-info">
              {vehicleDetails.map(detail => <span key={detail}>{detail}</span>)}
              {fuelType && <span title={fuelType.tooltip}>{fuelType.label} ({fuelType.abbreviation})</span>}
              {expense.notes && <p>{expense.notes}</p>}
              <button type="button" onClick={() => handleDelete(expense.id, expense.amount)}>
                <FaTrash aria-hidden="true" /> Eliminar gasto
              </button>
            </div>
          </details>
        );
      })}

      {nPages > 1 && (
        <div className="pagination">
          <button onClick={prevPage} disabled={currentPage === 1}>Anterior</button>
          <span>Página {currentPage} de {nPages}</span>
          <button onClick={nextPage} disabled={currentPage === nPages}>Siguiente</button>
        </div>
      )}
    </div>
  );
};

export default ExpenseHistory;
