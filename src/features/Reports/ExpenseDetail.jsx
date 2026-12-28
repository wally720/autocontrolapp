import { useState, useEffect, useMemo } from 'react';
import { formatCurrency } from '../ExpenseHistory';
import { FaQuestionCircle } from 'react-icons/fa';
import ReportTable from './ReportTable';
import { categoryIcons } from '../../utils/categoryIcons';
import { getExpenseVehicleDetailDisplays } from '../../utils/expenseDisplayUtils';
import { getExpenseFuelTypeDisplay } from '../../utils/fuelTypeUtils';
import './ExpenseDetail.css';

const ExpenseDetail = ({ expenses: reportExpenses }) => {
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categoryOptions = useMemo(() => {
    return [...new Set(reportExpenses
      .map(expense => expense.category)
      .filter(Boolean))]
      .sort((a, b) => a.localeCompare(b));
  }, [reportExpenses]);

  useEffect(() => {
    if (selectedCategory !== 'all' && !categoryOptions.includes(selectedCategory)) {
      setSelectedCategory('all');
    }
  }, [categoryOptions, selectedCategory]);

  const { filteredExpenses, totalAmount } = useMemo(() => {
    const filtered = reportExpenses.filter(expense => {
      return selectedCategory === 'all' || expense.category === selectedCategory;
    });

    filtered.sort((a, b) => b.date.localeCompare(a.date));

    const total = filtered.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

    return { filteredExpenses: filtered, totalAmount: total };
  }, [reportExpenses, selectedCategory]);

  return (
    <section className="report-panel">
      <div className="reports-detail-summary">
        <dl>
          <dt>Total de los movimientos visibles</dt>
          <dd>{formatCurrency(totalAmount)}</dd>
          <dd className="reports-caption">{filteredExpenses.length} {filteredExpenses.length === 1 ? 'registro' : 'registros'}</dd>
        </dl>
        <label className="reports-field" htmlFor="categoryFilter">
          <span>Categoría</span>
          <select id="categoryFilter" value={selectedCategory} onChange={event => setSelectedCategory(event.target.value)}>
            <option value="all">Todas las categorías</option>
            {categoryOptions.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </label>
      </div>
      <h3>Movimientos del periodo</h3>
      {filteredExpenses.length === 0 ? <p className="report-state">No hay movimientos para esta categoría.</p> : (
        <ReportTable label="Movimientos del periodo" className="report-table--detail"
          columns={[{ title: 'Categoría y detalles' }, { title: 'Fecha' }, { title: 'Monto', amount: true }]}
          rows={filteredExpenses.map(expense => {
            const vehicleDetails = getExpenseVehicleDetailDisplays(expense);
            const fuelTypeDisplay = getExpenseFuelTypeDisplay(expense);
            return { id: expense.id, cells: [
              <div className="reports-detail-entry" key={expense.id}>
                <div className="reports-detail-name">
                  <span aria-hidden="true">{categoryIcons[expense.category] || <FaQuestionCircle />}</span>
                  {expense.category}
                </div>
                {(vehicleDetails.length > 0 || fuelTypeDisplay) && (
                  <div className="reports-detail-meta">
                    {vehicleDetails.map(detail => <span key={detail}>{detail}</span>)}
                    {fuelTypeDisplay && <span title={fuelTypeDisplay.tooltip}>{fuelTypeDisplay.label}</span>}
                  </div>
                )}
                {expense.notes && <p>{expense.notes}</p>}
              </div>, expense.date, formatCurrency(expense.amount)
            ] };
          })}
        />
      )}
    </section>
  );
};

export default ExpenseDetail;
