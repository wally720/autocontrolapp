import { useId, useState } from 'react';
import VehicleDrawing from '../components/VehicleDrawing.jsx';
import { createVehicleDraft, getBodyOptions, selectVehicleType, VEHICLE_COLORS } from './vehicleOptions.js';
import './VehicleForm.css';

export default function VehicleForm({ plate = '', profile, onSave, onCancel, busy, error }) {
  const id = useId();
  const [newPlate, setNewPlate] = useState('');
  const [draft, setDraft] = useState(() => createVehicleDraft(profile));
  const editing = plate !== '';
  const selectedColor = VEHICLE_COLORS.find(({ value }) => value === draft.color);

  const updateField = (field, value) => setDraft((current) => ({ ...current, [field]: value }));
  const handleSubmit = (event) => {
    event.preventDefault();
    if (!busy) onSave(editing ? plate : newPlate, draft);
  };

  return (
    <form className="vehicle-form" onSubmit={handleSubmit} aria-busy={busy || undefined}>
      <div className="vehicle-form__preview">
        <VehicleDrawing profile={draft} />
      </div>

      <fieldset className="vehicle-form__fields" disabled={busy}>
        <fieldset className="vehicle-form__group">
          <legend>Tipo de vehículo</legend>
          <div className="vehicle-form__types">
            {[['car', 'Carro'], ['motorcycle', 'Moto']].map(([type, label]) => (
              <label className="vehicle-form__type" key={type}>
                <input
                  type="radio"
                  name={`${id}-type`}
                  value={type}
                  checked={draft.type === type}
                  onChange={() => setDraft((current) => selectVehicleType(current, type))}
                  required
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="vehicle-form__grid">
          <label className="vehicle-form__field">
            Placa
            <input
              className="vehicle-form__control"
              type="text"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              value={editing ? plate : newPlate}
              onChange={(event) => setNewPlate(event.target.value.toUpperCase())}
              maxLength={10}
              readOnly={editing}
              required={!editing}
            />
          </label>
          <label className="vehicle-form__field">
            <span>Marca {editing && <small>(opcional)</small>}</span>
            <input className="vehicle-form__control" maxLength={60} value={draft.brand}
              onChange={(event) => updateField('brand', event.target.value)} required={!editing} />
          </label>
          <label className="vehicle-form__field">
            <span>Línea o referencia <small>(opcional)</small></span>
            <input className="vehicle-form__control" maxLength={60} value={draft.line}
              onChange={(event) => updateField('line', event.target.value)} />
          </label>
          <label className="vehicle-form__field">
            <span>Modelo (año) <small>(opcional)</small></span>
            <input className="vehicle-form__control" inputMode="numeric" maxLength={4} pattern="[0-9]{4}"
              placeholder="AAAA" value={draft.year} onChange={(event) => updateField('year', event.target.value)} />
          </label>
          <label className="vehicle-form__field">
            <span>Tipo de carrocería <small>(opcional)</small></span>
            <select className="vehicle-form__control" value={draft.body}
              onChange={(event) => updateField('body', event.target.value)}>
              <option value="">Sin especificar</option>
              {getBodyOptions(draft.type).map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label className="vehicle-form__field">
            <span>Apodo <small>(opcional)</small></span>
            <input className="vehicle-form__control" maxLength={60} value={draft.nickname}
              onChange={(event) => updateField('nickname', event.target.value)} />
          </label>
        </div>

        <fieldset className="vehicle-form__group">
          <legend>Color <small>({editing ? 'opcional' : 'obligatorio'})</small></legend>
          <div className="vehicle-form__palette">
            {VEHICLE_COLORS.map(({ value, label }) => (
              <button type="button" className="vehicle-form__swatch" key={value}
                aria-pressed={draft.color === value} aria-label={label} title={label}
                onClick={() => updateField('color', value)}>
                <span aria-hidden="true" style={{ backgroundColor: value }} />
              </button>
            ))}
          </div>
          <div className="vehicle-form__color-row">
            <label className="vehicle-form__custom-color">
              <input className="vehicle-form__control" type="color" value={draft.color || VEHICLE_COLORS[0].value}
                onChange={(event) => updateField('color', event.target.value)} />
              Color personalizado
            </label>
            <span className="vehicle-form__color-value">{selectedColor?.label ?? (draft.color || 'Sin elegir')}</span>
          </div>
        </fieldset>
      </fieldset>

      {error && <p className="vehicle-form__error" role="alert">{error}</p>}
      <div className="vehicle-form__actions">
        <button type="button" onClick={onCancel} disabled={busy}>Cancelar</button>
        <button type="submit" disabled={busy}>
          {busy ? 'Guardando…' : editing ? 'Guardar cambios' : 'Registrar vehículo'}
        </button>
      </div>
    </form>
  );
}
