// src/features/Reports/MonthlyComparison.jsx
import { useMemo } from 'react';
import { formatCurrency } from '../ExpenseHistory';
import { getLocalDate } from '../../utils/dateUtils';
import { FiArrowUpRight, FiArrowDownRight, FiMinus } from 'react-icons/fi';
import './ComparisonCard.css';

const MonthlyComparison = ({ expenses: reportExpenses }) => {

  const { currentMonthTotal, previousMonthTotal, percentageChange } = useMemo(() => {
    // Usamos getLocalDate para obtener la fecha de hoy, evitando problemas de timezone.
    const todayStr = getLocalDate();
    const currentYear = parseInt(todayStr.substring(0, 4), 10);
    const currentMonth = parseInt(todayStr.substring(5, 7), 10); // 1-12

    let previousMonth = currentMonth - 1;
    let previousMonthYear = currentYear;

    if (previousMonth === 0) {
      previousMonth = 12;
      previousMonthYear = currentYear - 1;
    }

    const currentMonthPrefix = `${currentYear}-${String(currentMonth).padStart(2, '0')}-`;
    const previousMonthPrefix = `${previousMonthYear}-${String(previousMonth).padStart(2, '0')}-`;

    let currentMonthTotal = 0;
    let previousMonthTotal = 0;

    for (let i = 0; i < reportExpenses.length; i++) {
      const expense = reportExpenses[i];
      if (expense.date.startsWith(currentMonthPrefix)) {
        currentMonthTotal += expense.amount;
      } else if (expense.date.startsWith(previousMonthPrefix)) {
        previousMonthTotal += expense.amount;
      }
    }

    let percentageChange = 0;
    if (previousMonthTotal > 0) {
      percentageChange = ((currentMonthTotal - previousMonthTotal) / previousMonthTotal) * 100;
    } else if (currentMonthTotal > 0) {
      percentageChange = 100; // Si el mes anterior fue 0, cualquier gasto es un 100% de aumento
    }

    return { currentMonthTotal, previousMonthTotal, percentageChange };
  }, [reportExpenses]);

  const scale = Math.max(Math.abs(currentMonthTotal), Math.abs(previousMonthTotal), 1);
  const trend = percentageChange > 0 ? 'up' : percentageChange < 0 ? 'down' : 'equal';
  const TrendIcon = trend === 'up' ? FiArrowUpRight : trend === 'down' ? FiArrowDownRight : FiMinus;

  return (
    <section className="report-panel">
      <h3>Mes actual frente al anterior</h3>
      <p className="reports-caption">Se cuentan solo los gastos dentro del periodo elegido. El rango «Últimos 3 meses» incluye ambos meses.</p>
      <dl className="report-comparison">
        {[
          ['Mes anterior', previousMonthTotal],
          ['Mes actual', currentMonthTotal]
        ].map(([label, total]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{formatCurrency(total)}</dd>
            <div className="report-comparison-track" aria-hidden="true">
              <span style={{ width: `${Math.abs(total) / scale * 100}%` }} />
            </div>
          </div>
        ))}
      </dl>
      <p className={`report-comparison-change report-comparison-change--${trend}`}>
        <strong><TrendIcon aria-hidden="true" /> {percentageChange > 0 ? '+' : ''}{percentageChange.toFixed(1)}%</strong>
        <span>respecto al mes anterior</span>
      </p>
    </section>
  );
};

export default MonthlyComparison;
