// src/features/Reports/AverageByCategory.jsx
import { formatCurrency } from '../ExpenseHistory';
import ReportTable from './ReportTable';

const AverageByCategory = ({ expenses: reportExpenses }) => {

  const calculateAverages = () => {
    if (reportExpenses.length === 0) return [];

    const categoryCounts = {};
    const categoryTotals = {};

    reportExpenses.forEach(expense => {
      if (categoryTotals[expense.category]) {
        categoryTotals[expense.category] += expense.amount;
        categoryCounts[expense.category] += 1;
      } else {
        categoryTotals[expense.category] = expense.amount;
        categoryCounts[expense.category] = 1;
      }
    });

    return Object.keys(categoryTotals).map(category => ({
      category,
      average: categoryTotals[category] / categoryCounts[category],
      count: categoryCounts[category]
    })).sort((a, b) => b.average - a.average);
  };

  const averageData = calculateAverages();

  return (
    <section className="report-panel">
      <h3>Gasto por registro</h3>
      <ReportTable label="Gasto promedio por categoría"
        columns={[{ title: 'Categoría' }, { title: 'Registros' }, { title: 'Promedio', amount: true }]}
        rows={averageData.map(({ category, average, count }) => ({
          id: category, cells: [category, count, formatCurrency(average)]
        }))}
      />
    </section>
  );
};

export default AverageByCategory;
