// src/features/Reports/index.jsx
import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useExpenses } from '../../hooks/useExpenses';
import { getLocalDate, parseLocalDate } from '../../utils/dateUtils';
import { generateCSV, downloadCSV } from '../../utils/csvUtils';
import { prepareExpenseCsvData } from '../../utils/expenseExportUtils.js';
import { Link, useSearchParams } from 'react-router-dom';
import MonthlyEvolution from './MonthlyEvolution';
import CategoryDistribution from './CategoryDistribution';
import MaintenanceLog from './MaintenanceLog';
import AverageByCategory from './AverageByCategory';
import MonthlyComparison from './MonthlyComparison';
import FuelEfficiency from './FuelEfficiency';
import ExpenseDetail from './ExpenseDetail';
import VehicleContext from '../../context/VehicleContext';
import { useNotification } from '../../context/NotificationContext';
import {
  FiActivity, FiArrowRight, FiCalendar, FiColumns, FiDownload, FiList, FiPercent,
  FiPieChart, FiTool, FiTrendingUp, FiTruck
} from 'react-icons/fi';
import { formatCurrency } from '../ExpenseHistory';
import './Reports.css';

const REPORT_OPTIONS = [
  { id: 'efficiency', label: 'Eficiencia', icon: FiActivity, component: FuelEfficiency },
  { id: 'detail', label: 'Detalle', icon: FiList, component: ExpenseDetail },
  { id: 'comparison', label: 'Comparativa', icon: FiColumns, component: MonthlyComparison },
  { id: 'monthly', label: 'Evolución mensual', icon: FiTrendingUp, component: MonthlyEvolution },
  { id: 'category', label: 'Distribución', icon: FiPieChart, component: CategoryDistribution },
  { id: 'average', label: 'Promedios', icon: FiPercent, component: AverageByCategory },
  { id: 'log', label: 'Mantenimiento', icon: FiTool, component: MaintenanceLog }
];

const dateLabel = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', year: 'numeric' });

const REPORTS_WITH_KPIS = new Set(['detail', 'category', 'average']);

const PERIOD_OPTIONS = [
  { value: 'current-month', label: 'Este mes' },
  { value: 'previous-month', label: 'Mes anterior' },
  { value: 'last-3-months', label: 'Últimos 3 meses' },
  { value: 'current-year', label: 'Año actual' },
  { value: 'custom', label: 'Rango personalizado' }
];

const toDateInputValue = (date) => getLocalDate(date);

const getPeriodRange = (period) => {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();

  if (period === 'previous-month') {
    return {
      startDate: toDateInputValue(new Date(year, month - 1, 1)),
      endDate: toDateInputValue(new Date(year, month, 0))
    };
  }

  if (period === 'last-3-months') {
    const start = new Date(today);
    start.setMonth(start.getMonth() - 2, 1);
    return {
      startDate: toDateInputValue(start),
      endDate: toDateInputValue(today)
    };
  }

  if (period === 'current-year') {
    return {
      startDate: toDateInputValue(new Date(year, 0, 1)),
      endDate: toDateInputValue(today)
    };
  }

  return {
    startDate: toDateInputValue(new Date(year, month, 1)),
    endDate: toDateInputValue(today)
  };
};

const getMonthSpan = (startDate, endDate) => {
  if (!startDate || !endDate) return 1;

  const [startYear, startMonth] = startDate.split('-').map(Number);
  const [endYear, endMonth] = endDate.split('-').map(Number);
  const span = ((endYear - startYear) * 12) + endMonth - startMonth + 1;

  return Math.max(span, 1);
};

const buildReportKpis = (filteredExpenses, startDate, endDate) => {
  const total = filteredExpenses.reduce((sum, expense) => sum + (Number(expense.amount) || 0), 0);
  const categoryTotals = filteredExpenses.reduce((acc, expense) => {
    if (!expense.category) return acc;

    acc[expense.category] = (acc[expense.category] || 0) + (Number(expense.amount) || 0);
    return acc;
  }, {});
  const topCategory = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0];
  const monthSpan = getMonthSpan(startDate, endDate);

  return {
    total,
    count: filteredExpenses.length,
    topCategory,
    averageMonthly: total / monthSpan
  };
};

const Reports = () => {
  const { expenses, loading } = useExpenses();
  const { showNotification } = useNotification();
  const { selectedVehicle } = useContext(VehicleContext);
  const periodControl = useRef(null);
  const startDateControl = useRef(null);
  const [searchParams] = useSearchParams();
  const initialReport = searchParams.get('report') === 'detail' ? 'detail' : 'efficiency';
  const [activeReport, setActiveReport] = useState(initialReport);
  const [selectedPeriod, setSelectedPeriod] = useState('current-month');
  const [customRange, setCustomRange] = useState(() => getPeriodRange('current-month'));

  const activeRange = useMemo(() => {
    if (selectedPeriod === 'custom') return customRange;

    return getPeriodRange(selectedPeriod);
  }, [customRange, selectedPeriod]);

  const filteredExpenses = useMemo(() => {
    if (!activeRange.startDate || !activeRange.endDate) return [];

    return expenses.filter(expense => expense.date >= activeRange.startDate && expense.date <= activeRange.endDate);
  }, [activeRange, expenses]);

  const kpis = useMemo(() => buildReportKpis(filteredExpenses, activeRange.startDate, activeRange.endDate), [activeRange, filteredExpenses]);
  const shouldShowKpis = REPORTS_WITH_KPIS.has(activeReport);

  useEffect(() => {
    setActiveReport(initialReport);
  }, [initialReport]);

  const handleExportCSV = () => {
    if (loading || expenses.length === 0) {
      showNotification('No hay datos para exportar o los datos aún se están cargando.', 'error');
      return;
    }

    const { headers, data } = prepareExpenseCsvData(expenses);

    const csvString = generateCSV(headers, data);
    const fileName = `gastos_${expenses.length > 0 ? expenses[0].vehicleId : 'export'}_${getLocalDate()}.csv`;

    downloadCSV(csvString, fileName);
    showNotification('CSV exportado correctamente.', 'success');
  };

  const handlePeriodChange = (event) => {
    const nextPeriod = event.target.value;
    setSelectedPeriod(nextPeriod);

    if (nextPeriod !== 'custom') {
      setCustomRange(getPeriodRange(nextPeriod));
    }
  };

  const handleCustomDateChange = (field, value) => {
    setSelectedPeriod('custom');
    setCustomRange(previous => ({ ...previous, [field]: value }));
  };

  const activeOption = REPORT_OPTIONS.find(option => option.id === activeReport);
  const { component: ActiveReport, icon: ActiveIcon } = activeOption;
  const { startDate, endDate } = activeRange;
  const rangeIncomplete = !startDate || !endDate;
  const rangeReversed = !rangeIncomplete && startDate > endDate;
  const empty = rangeIncomplete || rangeReversed || filteredExpenses.length === 0;
  const emptyTitle = rangeIncomplete ? 'Faltan fechas'
    : rangeReversed ? 'Revisá el orden de las fechas'
      : !selectedVehicle ? 'No hay un vehículo seleccionado'
        : expenses.length ? 'No hay gastos en estas fechas' : 'Todavía no hay gastos';
  const emptyHint = rangeIncomplete ? 'Elegí una fecha de inicio y una de cierre.'
    : rangeReversed ? 'La fecha de inicio no puede ser posterior a la de cierre.'
      : !selectedVehicle ? 'Elegí un vehículo en la barra superior, si tenés alguno asignado.'
        : expenses.length ? 'Elegí un periodo más amplio o probá con otras fechas.'
          : 'Cuando registres un gasto en este vehículo, vas a poder analizarlo acá.';
  const canExport = !loading && expenses.length > 0;

  return (
    <section className="reports-container" aria-labelledby="reports-title">
      <header className="reports-heading">
        <h1 id="reports-title">Reportes</h1>
        <p><FiTruck aria-hidden="true" /> {selectedVehicle ? `Vehículo · ${selectedVehicle}` : 'Sin vehículo seleccionado'}</p>
      </header>

      <div className="reports-workspace">
        <fieldset className="reports-picker">
          <legend>Tipo de reporte</legend>
          <div className="reports-options">
            {REPORT_OPTIONS.map(({ id, label, icon: Icon }) => (
              <label className="reports-option" key={id}>
                <input type="radio" name="report-type" value={id} checked={activeReport === id} onChange={() => setActiveReport(id)} />
                <span><Icon aria-hidden="true" /> {label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="reports-results">
          <section className="reports-period-panel" aria-label="Periodo de análisis">
            <label className="reports-field" htmlFor="report-period">
              <span>Periodo</span>
              <select id="report-period" ref={periodControl} value={selectedPeriod} onChange={handlePeriodChange}>
                {PERIOD_OPTIONS.map(option => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </label>
            {selectedPeriod === 'custom' ? (
              <div className="reports-date-fields" role="group" aria-label="Fechas personalizadas">
                <label className="reports-field" htmlFor="report-start-date">
                  <span>Desde</span>
                  <input id="report-start-date" ref={startDateControl} type="date" value={startDate} aria-invalid={rangeReversed}
                    onChange={event => handleCustomDateChange('startDate', event.target.value)} />
                </label>
                <label className="reports-field" htmlFor="report-end-date">
                  <span>Hasta</span>
                  <input id="report-end-date" type="date" value={endDate} aria-invalid={rangeReversed}
                    onChange={event => handleCustomDateChange('endDate', event.target.value)} />
                </label>
              </div>
            ) : (
              <button className="reports-dates-button" type="button" onClick={() => {
                setSelectedPeriod('custom');
                requestAnimationFrame(() => startDateControl.current?.focus());
              }}>
                <FiCalendar aria-hidden="true" />
                <span><strong>Editar fechas</strong><small>{dateLabel.formatRange(parseLocalDate(startDate), parseLocalDate(endDate))}</small></span>
              </button>
            )}
          </section>

          <section className="report-content" aria-labelledby="active-report-title" aria-busy={loading}>
            <h2 id="active-report-title"><ActiveIcon aria-hidden="true" /> {activeOption.label}</h2>
            {loading ? <p className="report-state" role="status">Cargando gastos del vehículo…</p> : empty ? (
              <div className="reports-empty">
                <div className="reports-empty-mark" aria-hidden="true"><ActiveIcon /></div>
                <div>
                  <h3>{emptyTitle}</h3>
                  <p>{emptyHint}</p>
                  {!rangeIncomplete && !rangeReversed && selectedVehicle && (expenses.length ? (
                    <button className="reports-action" type="button" onClick={() => periodControl.current?.focus()}>
                      Cambiar periodo <FiArrowRight aria-hidden="true" />
                    </button>
                  ) : (
                    <Link className="reports-action" to="/">Ir a Gastos <FiArrowRight aria-hidden="true" /></Link>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {shouldShowKpis && (
                  <dl className="reports-ledger" aria-label="Indicadores del periodo">
                    <div><dt>Total del periodo</dt><dd>{formatCurrency(kpis.total)}</dd></div>
                    <div><dt>Gastos registrados</dt><dd>{kpis.count}</dd></div>
                    <div><dt>Mayor gasto por categoría</dt><dd>{kpis.topCategory?.[0] || 'Sin categoría'}</dd>
                      {kpis.topCategory && <dd className="reports-caption">{formatCurrency(kpis.topCategory[1])}</dd>}</div>
                    <div><dt>Promedio mensual aprox.</dt><dd>{formatCurrency(kpis.averageMonthly)}</dd></div>
                  </dl>
                )}
                <ActiveReport expenses={filteredExpenses} />
              </>
            )}
          </section>

          <footer className="report-export-panel">
            <div>
              <h2>Historial en CSV</h2>
              <p id="report-export-scope">Incluye todos los gastos del vehículo, sin aplicar los filtros del reporte.</p>
              {!loading && !canExport && <p>No hay gastos para descargar.</p>}
            </div>
            <button type="button" className="export-button" onClick={handleExportCSV} disabled={!canExport}
              aria-describedby="report-export-scope">
              <FiDownload aria-hidden="true" /> Descargar CSV
            </button>
          </footer>
        </div>
      </div>
    </section>
  );
};

export default Reports;
