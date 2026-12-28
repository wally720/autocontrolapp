import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { formatCurrency } from '../ExpenseHistory';

const COMPACT_VALUE_LIMITS = {
  millionMinimum: 999_500,
  millionDivisor: 1_000_000,
  thousandMinimum: 1_000,
  thousandDivisor: 1_000
};

const formatCompactChartValue = (value) => {
  const numericValue = Number(value) || 0;
  const absoluteValue = Math.abs(numericValue);

  if (absoluteValue >= COMPACT_VALUE_LIMITS.millionMinimum) {
    return `${formatScaledValue(numericValue / COMPACT_VALUE_LIMITS.millionDivisor)}M`;
  }

  if (absoluteValue >= COMPACT_VALUE_LIMITS.thousandMinimum) {
    return `${formatScaledValue(numericValue / COMPACT_VALUE_LIMITS.thousandDivisor)}K`;
  }

  return new Intl.NumberFormat(undefined, {
    maximumFractionDigits: Number.isInteger(numericValue) ? 0 : 2
  }).format(numericValue);
};

const formatScaledValue = (value) => {
  return new Intl.NumberFormat(undefined, {
    maximumFractionDigits: Math.abs(value) < 10 ? 1 : 0
  }).format(value);
};

const MonthlyEvolution = ({ expenses: reportExpenses }) => {
  // Procesar los datos para agruparlos por mes
  const data = reportExpenses.reduce((acc, expense) => {
    // Parseamos la fecha manualmente y creamos un objeto Date local para obtener el nombre del mes
    const [year, monthNum] = expense.date.split('-').map(Number);
    const dateObj = new Date(year, monthNum - 1, 1);
    const month = dateObj.toLocaleString(undefined, { month: 'short', year: '2-digit' });
    const existingMonth = acc.find(item => item.month === month);

    if (existingMonth) {
      existingMonth.total += expense.amount;
    } else {
      acc.push({ month, total: expense.amount });
    }

    return acc;
  }, []).reverse(); // Revertir para mostrar los meses más recientes primero

  return (
    <section className="report-panel">
      <h3>Gasto por mes</h3>
      <div className="chart-shell">
        <ResponsiveContainer width="100%" height={224}>
          <BarChart data={data} margin={{ top: 12, right: 8, bottom: 0, left: 0 }} barCategoryGap="16%">
            <CartesianGrid strokeDasharray="3 5" stroke="var(--color-border)" vertical={false} />
            <XAxis dataKey="month" tickLine={false} axisLine={false} minTickGap={16} />
            <YAxis width={44} tickCount={4} tickLine={false} axisLine={false} tickFormatter={formatCompactChartValue} />
            <Tooltip
              cursor={{ fill: 'var(--color-surface-soft)' }}
              contentStyle={{ background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)' }}
              itemStyle={{ color: 'var(--color-text)' }}
              formatter={formatCurrency}
            />
            <Bar dataKey="total" fill="var(--color-accent)" radius={[4, 4, 0, 0]}
              maxBarSize={44} name="Total gastado" isAnimationActive={false}
              activeBar={{ fill: 'var(--color-text)' }} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ul className="chart-legend" aria-label="Totales por mes">
        {data.map(({ month, total }) => <li key={month}><span>{month}</span><strong>{formatCurrency(total)}</strong></li>)}
      </ul>
    </section>
  );
};

export default MonthlyEvolution;
