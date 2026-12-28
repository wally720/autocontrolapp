import { useState } from 'react';
import { acceptAmountEdit, parseExpenseAmount } from '../utils/expenseAmount';
import { useExpenses } from '../hooks/useExpenses';
import { useNotification } from '../context/NotificationContext';
import { getLocalDate } from '../utils/dateUtils';
import { CATEGORY_FUEL, CATEGORIES } from '../utils/constants';
import { DEFAULT_FUEL_TYPE, FUEL_TYPE_OPTIONS, getFuelTypeOption } from '../utils/fuelTypeUtils';
import { FaPlus, FaPen } from 'react-icons/fa';
import { FiCalendar, FiCheck, FiChevronUp, FiEdit3, FiPlus } from 'react-icons/fi';
import PaletteSelector from '../components/PaletteSelector';
import './ExpenseForm.css';

const dateLabel = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', year: 'numeric' });

const choices = [
  [CATEGORIES.FUEL, <svg key="fuel" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21h12m-10 0V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v16M5 11h8m0 3h2a1 1 0 0 1 1 1v2a2 2 0 0 0 4 0V9l-3-3m1 1v3l2 1"/></svg>],
  [CATEGORIES.MAINTENANCE, <svg key="wrench" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 7a5 5 0 0 1-6.8 4.7l-8.4 8.4a2 2 0 0 1-2.9-2.9l8.4-8.4A5 5 0 0 1 17 2.5l-2.8 2.8 1 2.6 2.6 1z"/></svg>],
  [CATEGORIES.PARKING, <svg key="parking" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 17V7h4a2.5 2.5 0 0 1 0 5H9"/></svg>],
  [CATEGORIES.TOLLS, <svg key="toll" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21h18M5 21V8h5v13M4 8h7L9.5 4h-4zM5 12h5m0 2 10-4 1 2.5-11 4.5m4-4.5 1 2.5m3-4 1 2.5"/></svg>],
  [CATEGORIES.WASH, <svg key="wash" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 16l2-5h12l2 5v4H4zm0 0h16M7 18h1m8 0h1M10 7c0-1 2-4 2-4s2 3 2 4a2 2 0 0 1-4 0z"/></svg>],
  [CATEGORIES.TIRES, <svg key="tire" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="m7 4 2 2m6-1 2 1m3 2-2 2m2 5-2 1m-3 4-1-2m-6 2 1-2m-5-3 2-1m-2-5 2 1"/></svg>],
  [CATEGORIES.INSURANCE, <svg key="paper" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h9l5 5v13H5zm9 0v5h5m-11 4h8m-8 4h5"/></svg>],
  [CATEGORIES.TAXES, <svg key="tax" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h18L12 3 3 9zm0 12h18M6 12v6m6-6v6m6-6v6"/></svg>],
  [CATEGORIES.OTHER, <svg key="more" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></svg>],
];

const ExpenseForm = () => {
  const { addExpense } = useExpenses();
  const { showNotification } = useNotification();

  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(CATEGORY_FUEL);
  const [date, setDate] = useState(getLocalDate());
  const [notes, setNotes] = useState('');
  const [notesOpen, setNotesOpen] = useState(false);
  const hasNotes = Boolean(notes.trim());
  const NotesIcon = notesOpen ? FiChevronUp : hasNotes ? FiCheck : FiPlus;
  const [odometer, setOdometer] = useState('');
  const [gallons, setGallons] = useState('');
  const [fuelType, setFuelType] = useState(DEFAULT_FUEL_TYPE);

  const isFuel = category === CATEGORY_FUEL;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || !category || !date) {
      showNotification('Por favor completá todos los campos obligatorios.', 'error');
      return;
    }

    if (notes.length > 500) {
      showNotification('Las notas no pueden exceder los 500 caracteres.', 'error');
      return;
    }

    const parsedAmount = parseExpenseAmount(amount);
    if (parsedAmount === null) {
      showNotification('Ingresá un monto positivo, por ejemplo 125.000 o 125.000,50.', 'error');
      return;
    }

    const newExpense = {
      amount: parsedAmount,
      category,
      date,
      notes: notes,
    };

    if (isFuel) {
      if (!odometer || !gallons) {
        showNotification('Para gastos de combustible tenés que ingresar odómetro (kilometraje) y galones.', 'error');
        return;
      }
      newExpense.odometer = parseFloat(odometer);
      newExpense.gallons = parseFloat(gallons);
      newExpense.fuelType = fuelType;
    } else if (odometer) {
      newExpense.odometer = parseFloat(odometer);
    }

    const created = await addExpense(newExpense);

    if (!created) {
      return;
    }

    showNotification('Gasto agregado correctamente.', 'success');

    setAmount('');
    setCategory(CATEGORY_FUEL);
    setDate(getLocalDate());
    setNotes('');
    setNotesOpen(false);
    setOdometer('');
    setGallons('');
    setFuelType(DEFAULT_FUEL_TYPE);
  };

  return (
    <form onSubmit={handleSubmit} className="expense-form">
      <header className="section-title">
        <h1>Registrar gasto</h1>
        <PaletteSelector />
      </header>
      <div className="amount-block">
        <label htmlFor="amount">Monto</label>
        <div className="amount-reading">
          <span className="currency" aria-hidden="true">$</span>
          <input id="amount" type="text" inputMode="decimal" placeholder="125.000"
            required value={amount} onChange={e => setAmount(acceptAmountEdit(amount, e.target.value))} />
          <FaPen className="edit" aria-hidden="true" />
        </div>
      </div>
      <fieldset>
        <legend>Categoría</legend>
        <div className="categories">
          {choices.map(([name, icon]) => (
            <label className="choice" key={name}>
              <input type="radio" name="category" value={name} aria-label={name}
                checked={category === name} onChange={() => setCategory(name)} />
              <span>{icon}{name === CATEGORIES.INSURANCE ? 'Seguros' : name}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className={isFuel ? 'fuel-fields' : 'optional-km'}>
        {isFuel && (
          <div className="field">
            <label htmlFor="gallons" title="Galones o litros">Cantidad</label>
            <input id="gallons" type="number" inputMode="decimal" step="0.01" required
              placeholder="8,5" aria-label="Cantidad en galones o litros"
              value={gallons} onChange={e => setGallons(e.target.value)} />
          </div>
        )}
        <div className="field">
          <label htmlFor="odometer">Odómetro (km){!isFuel && ' · Opcional'}</label>
          <input id="odometer" type="number" inputMode="numeric" required={isFuel}
            placeholder="85400" value={odometer} onChange={e => setOdometer(e.target.value)} />
        </div>
        {isFuel && (
          <div className="field">
            <label htmlFor="fuel-type">Tipo</label>
            <div className="fuel-picker">
              <span aria-hidden="true">{getFuelTypeOption(fuelType).label}</span>
              <select id="fuel-type" aria-label="Tipo de combustible" value={fuelType}
                onChange={e => setFuelType(e.target.value)}>
                {FUEL_TYPE_OPTIONS.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label === option.tooltip ? option.label : `${option.label} (${option.tooltip})`}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>
      <div className="expense-actions">
        <label className="expense-action date-action" htmlFor="date">
          <FiCalendar aria-hidden="true" />
          <span>Fecha</span>
          <strong aria-hidden="true">{date ? dateLabel.format(new Date(`${date}T12:00`)) : 'Elegir fecha'}</strong>
          <input id="date" type="date" required value={date} onChange={e => setDate(e.target.value)}
            onClick={event => {
              if (navigator.userActivation?.isActive) event.currentTarget.showPicker?.();
            }} />
        </label>
        <button className="expense-action" type="button" aria-expanded={notesOpen}
          aria-controls="notes-panel" onClick={() => setNotesOpen(open => !open)}>
          <FiEdit3 aria-hidden="true" />
          <span>Notas</span>
          <strong>{notesOpen ? 'Cerrar' : hasNotes ? 'Editar' : 'Agregar'}</strong>
          <NotesIcon aria-hidden="true" />
        </button>
      </div>
      <div id="notes-panel" hidden={!notesOpen}>
        {notesOpen && (
          <div className="field">
            <label htmlFor="notes">Notas (opcional) · {notes.length}/500</label>
            <textarea id="notes" autoFocus maxLength={500} rows={3} placeholder="Ej: Cambio de aceite"
              value={notes} onChange={e => setNotes(e.target.value)} />
          </div>
        )}
      </div>
      <button type="submit" className="primary">Agregar gasto <FaPlus aria-hidden="true" /></button>
    </form>
  );
};

export default ExpenseForm;
