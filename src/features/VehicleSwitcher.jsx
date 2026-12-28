import { useContext, useEffect, useId, useRef, useState } from 'react';
import VehicleContext from '../context/VehicleContext';
import { useAuth } from '../context/AuthContext';
import { auth, firestore } from '../config/firebase';
import VehicleDrawing from '../components/VehicleDrawing';
import { MAX_VEHICLES_ERROR_MSG, MAX_VEHICLES_PER_USER } from '../utils/constants';
import VehicleForm from './VehicleForm';
import { GarageError, saveGarageVehicle, vehicleDisplayName } from './garage';
import { getBodyOptions, VEHICLE_COLORS } from './vehicleOptions';
import './VehicleSwitcher.css';

const listPanel = { mode: 'list' };

function GarageList({ vehicles, vehicleDetails, garageLoading, garageError, openPanel }) {
  const atLimit = vehicles.length >= MAX_VEHICLES_PER_USER;
  if (garageLoading) return <p role="status">Cargando tus placas…</p>;
  if (garageError) return <p role="alert">{garageError}</p>;

  return (
    <>
      <p className="garage-dialog__note">{vehicles.length} de {MAX_VEHICLES_PER_USER} placas</p>
      {vehicles.length === 0 ? <p>Aún no tenés vehículos en tu garaje.</p> : (
        <ul className="garage-list" role="list">
          {vehicles.map((plate) => {
            const entry = vehicleDetails.get(plate);
            const profile = entry?.profile;
            const name = vehicleDisplayName(plate, profile);
            const owner = entry?.access === 'owner';
            const shared = entry?.access === 'shared';
            const status = owner ? (profile ? 'Propio' : 'Propio · ficha pendiente')
              : shared ? (profile ? 'Compartido · solo lectura' : 'Compartido · sin ficha')
                : !entry ? 'Cargando ficha…' : entry.access === 'error' ? 'No se pudo cargar la ficha' : 'Ficha no disponible';
            const action = owner ? (profile ? 'Editar ficha' : 'Completar ficha') : 'Ver ficha';
            return (
              <li className="garage-list__row" key={plate}>
                <div className="garage-list__identity">
                  <strong>{name}</strong>
                  <span>{[name !== plate && plate, profile?.year, status].filter(Boolean).join(' · ')}</span>
                </div>
                {(owner || (shared && profile)) && (
                  <button type="button" aria-label={`${action} de ${plate}`} onClick={() => openPanel({ mode: owner ? 'edit' : 'view', plate })}>
                    {action}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {atLimit ? <p className="garage-dialog__note">{MAX_VEHICLES_ERROR_MSG}</p> : (
        <div className="garage-dialog__actions">
          <button className="garage-dialog__primary" type="button" onClick={() => openPanel({ mode: 'add' })}>Registrar vehículo</button>
          <button type="button" onClick={() => openPanel({ mode: 'link' })}>Vincular placa</button>
        </div>
      )}
    </>
  );
}

function SharedVehicle({ plate, profile }) {
  const body = getBodyOptions(profile.type).find(({ value }) => value === profile.body)?.label;
  const color = VEHICLE_COLORS.find(({ value }) => value === profile.color)?.label ?? profile.color;
  const fields = [
    ['Placa', plate], ['Tipo', profile.type === 'motorcycle' ? 'Moto' : 'Carro'],
    ['Marca', profile.brand], ['Línea o referencia', profile.line], ['Modelo (año)', profile.year],
    ['Tipo de carrocería', body], ['Color', color], ['Apodo', profile.nickname],
  ];
  return (
    <>
      <p className="garage-dialog__note">Vehículo compartido. Solo el propietario puede editar su ficha.</p>
      <div className="garage-dialog__drawing"><VehicleDrawing profile={profile} /></div>
      <dl className="garage-dialog__details">
        {fields.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value || 'Sin especificar'}</dd></div>)}
      </dl>
    </>
  );
}

function LinkPlateForm({ onSave, onCancel, busy, error }) {
  const [plate, setPlate] = useState('');
  return (
    <form className="garage-link-form" aria-busy={busy || undefined} onSubmit={(event) => { event.preventDefault(); if (!busy) onSave(plate); }}>
      <p>Ingresá una placa ya registrada para la que tenés acceso.</p>
      <label>
        Placa
        <input className="vehicle-form__control" autoComplete="off" autoCapitalize="characters" spellCheck={false}
          maxLength={10} value={plate} onChange={(event) => setPlate(event.target.value.toUpperCase())} required disabled={busy} />
      </label>
      {error && <p className="vehicle-form__error" role="alert">{error}</p>}
      <div className="garage-dialog__actions">
        <button type="button" onClick={onCancel} disabled={busy}>Cancelar</button>
        <button className="garage-dialog__primary" type="submit" disabled={busy}>{busy ? 'Vinculando…' : 'Vincular placa'}</button>
      </div>
    </form>
  );
}

export default function VehicleSwitcher({ onOpen }) {
  const { vehicles, selectedVehicle, setSelectedVehicle, vehicleDetails, garageLoading, garageError } = useContext(VehicleContext);
  const { currentUser } = useAuth();
  const id = useId();
  const dialog = useRef(null);
  const trigger = useRef(null);
  const heading = useRef(null);
  const saving = useRef(false);
  const [panel, setPanel] = useState(listPanel);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const entry = vehicles.includes(panel.plate) ? vehicleDetails.get(panel.plate) : undefined;
  const editing = panel.mode === 'edit';
  const viewing = panel.mode === 'view';
  const canEdit = entry?.access === 'owner';
  const sharedProfile = entry?.access === 'shared' ? entry.profile : undefined;
  const lostAccess = (editing && !canEdit) || (viewing && !sharedProfile);
  const formOpen = panel.mode === 'add' || panel.mode === 'link' || (editing && canEdit);
  const panelTitle = panel.mode === 'add' ? 'Registrar vehículo'
    : panel.mode === 'link' ? 'Vincular placa'
      : panel.mode === 'edit' ? (entry?.profile ? 'Editar ficha' : 'Completar ficha')
        : panel.mode === 'view' ? 'Ficha compartida' : 'Mi Garaje';

  useEffect(() => {
    if (dialog.current?.open) heading.current?.focus();
  }, [panel]);

  const openPanel = (nextPanel) => {
    setError('');
    setMessage('');
    setPanel(nextPanel);
  };

  const closePanel = () => openPanel(listPanel);

  const closeGarage = () => {
    closePanel();
    trigger.current?.focus();
  };

  const save = async (plate, draft) => {
    const uid = currentUser?.uid;
    if (saving.current || !uid || auth.currentUser?.uid !== uid) return;
    saving.current = true;
    setBusy(true);
    setError('');
    try {
      const result = await saveGarageVehicle(firestore, { uid, mode: panel.mode, plate, draft });
      if (auth.currentUser?.uid !== uid) return;
      setPanel(listPanel);
      setMessage(result.action === 'updated' ? `Ficha de ${result.plate} guardada.`
        : result.action === 'already-linked' ? `La placa ${result.plate} ya está en tu garaje.`
          : `Vehículo ${result.plate} agregado correctamente.`);
    } catch (saveError) {
      if (auth.currentUser?.uid !== uid) return;
      setError(saveError instanceof GarageError ? saveError.message : 'Error al procesar la placa. Por favor, intentá de nuevo.');
    } finally {
      saving.current = false;
      setBusy(false);
    }
  };

  return (
    <div className="vehicle-switcher-container">
      <label htmlFor={`${id}-select`} className="vehicle-switcher-label">Vehículo</label>
      <select id={`${id}-select`} className="vehicle-select" value={selectedVehicle}
        onChange={(event) => setSelectedVehicle(event.target.value)} disabled={garageLoading || vehicles.length === 0}>
        {vehicles.length === 0 && <option value="">{garageLoading ? 'Cargando…' : garageError ? 'No disponible' : 'Sin vehículos'}</option>}
        {vehicles.map((plate) => <option key={plate} value={plate}>{plate}</option>)}
      </select>
      <button type="button" aria-haspopup="dialog" aria-controls={`${id}-garage`} ref={trigger} onClick={() => {
        onOpen?.();
        dialog.current.showModal();
        heading.current?.focus();
      }}>Mi Garaje</button>

      <dialog id={`${id}-garage`} ref={dialog} className="garage-dialog" aria-labelledby={`${id}-title`}
        onClose={closeGarage} onCancel={(event) => {
          if (saving.current) event.preventDefault();
          else if (formOpen && !window.confirm('¿Descartar este formulario sin guardar?')) event.preventDefault();
        }}>
        <header className="garage-dialog__header">
          <h2 id={`${id}-title`} ref={heading} tabIndex={-1}>{panelTitle}</h2>
          {!formOpen && <button type="button" onClick={() => dialog.current.close()}>Cerrar</button>}
        </header>
        <p className="garage-dialog__notice" role="status">{message}</p>
        {panel.mode === 'list' && <GarageList {...{ vehicles, vehicleDetails, garageLoading, garageError, openPanel }} />}
        {panel.mode === 'add' && <VehicleForm key="add" onSave={save} onCancel={closePanel} busy={busy} error={error} />}
        {panel.mode === 'link' && <LinkPlateForm onSave={save} onCancel={closePanel} busy={busy} error={error} />}
        {editing && canEdit && (
          <VehicleForm key={`edit-${panel.plate}`} plate={panel.plate} profile={entry.profile} onSave={save}
            onCancel={closePanel} busy={busy} error={error} />
        )}
        {viewing && sharedProfile && <SharedVehicle plate={panel.plate} profile={sharedProfile} />}
        {lostAccess && <p role="alert">La ficha ya no está disponible.</p>}
        {(viewing || lostAccess) && <button type="button" disabled={busy} onClick={closePanel}>Volver a Mi Garaje</button>}
      </dialog>
    </div>
  );
}
