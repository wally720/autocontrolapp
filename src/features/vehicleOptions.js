const CAR_BODIES = [
  { value: 'sedan', label: 'Sedán' },
  { value: 'hatchback', label: 'Hatchback' },
  { value: 'suv', label: 'SUV' },
  { value: 'pickup', label: 'Pickup' },
  { value: 'sport', label: 'Deportivo' },
  { value: 'van', label: 'Van' },
];

const MOTORCYCLE_BODIES = [
  { value: 'sport', label: 'Deportiva' },
  { value: 'naked', label: 'Naked' },
  { value: 'scooter', label: 'Scooter' },
  { value: 'dual', label: 'Doble propósito' },
  { value: 'touring', label: 'Turismo' },
  { value: 'cruiser', label: 'Cruiser' },
];

export const VEHICLE_COLORS = [
  { value: '#c4cbd3', label: 'Plata' },
  { value: '#f2f4f5', label: 'Blanco' },
  { value: '#20242a', label: 'Negro' },
  { value: '#e24e53', label: 'Rojo' },
  { value: '#3677cf', label: 'Azul' },
  { value: '#358666', label: 'Verde' },
  { value: '#e6af44', label: 'Amarillo' },
];

export function getBodyOptions(type) {
  if (type === 'car') return CAR_BODIES;
  if (type === 'motorcycle') return MOTORCYCLE_BODIES;
  return [];
}

export function createVehicleDraft(profile) {
  const readField = (key) => typeof profile?.[key] === 'string' ? profile[key] : '';
  const type = profile?.type === 'motorcycle' ? 'motorcycle' : 'car';

  return {
    type,
    brand: readField('brand'),
    line: readField('line'),
    year: readField('year'),
    body: readField('body'),
    color: readField('color').toLowerCase(),
    nickname: readField('nickname'),
  };
}

export function selectVehicleType(draft, type) {
  return draft.type === type ? draft : { ...draft, type, body: '' };
}
