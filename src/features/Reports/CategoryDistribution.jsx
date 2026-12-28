// src/features/Reports/CategoryDistribution.jsx
import { useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { formatCurrency } from '../ExpenseHistory';

// Paleta de colores para el gráfico de torta
const COLORS = ['var(--color-accent)', 'var(--color-primary)', 'var(--color-success)', '#ff9f6e', '#a78bfa', '#67e8f9', '#c8d3e5', 'var(--color-danger)', '#c084fc'];
const TOOLTIP_STYLE = {
  backgroundColor: 'var(--color-bg)',
  border: '1px solid var(--color-border)',
  borderRadius: 'var(--radius-sm)',
  color: 'var(--color-text)'
};

const CategoryDistribution = ({ expenses: reportExpenses }) => {

  // Procesar los datos para agruparlos por categoría de forma eficiente O(N)
  // Se utiliza useMemo para evitar cálculos innecesarios en cada renderizado
  const data = useMemo(() => {
    if (!reportExpenses || reportExpenses.length === 0) return [];

    return Array.from(
      reportExpenses.reduce((acc, expense) => {
        const { category, amount } = expense;
        const existing = acc.get(category);
        if (existing) {
          existing.value += amount;
        } else {
          acc.set(category, { name: category, value: amount });
        }
        return acc;
      }, new Map()).values()
    ).sort((a, b) => b.value - a.value);
  }, [reportExpenses]);

  const total = data.reduce((sum, entry) => sum + entry.value, 0);

  return (
    <section className="report-panel report-panel--distribution">
      <h3>Participación por categoría</h3>
      <div className="chart-shell distribution-donut">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" outerRadius="97%" innerRadius="71%"
              startAngle={90} endAngle={-270}
              stroke="var(--color-bg-elevated)" strokeWidth={3} isAnimationActive={false}>
              {data.map((entry, index) => (
                <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={TOOLTIP_STYLE} itemStyle={{ color: 'var(--color-text)' }} formatter={formatCurrency} />
          </PieChart>
        </ResponsiveContainer>
        <div className="donut-center" aria-hidden="true">
          <span>Total del periodo</span>
          <strong>{formatCurrency(total)}</strong>
        </div>
      </div>
      <ul className="chart-legend" aria-label="Total y participación por categoría">
        {data.map((entry, index) => (
          <li key={entry.name}>
            <span><i aria-hidden="true" style={{ '--series-color': COLORS[index % COLORS.length] }} />{entry.name}</span>
            <strong>{formatCurrency(entry.value)}</strong>
            <span className="distribution-share">{total ? (entry.value / total * 100).toFixed(1) : 0}%</span>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default CategoryDistribution;
