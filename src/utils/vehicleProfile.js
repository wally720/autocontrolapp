// Keep the persisted values in sync with validVehicleProfile in firestore.rules.
const BODIES = {
  car: ['sedan', 'hatchback', 'suv', 'pickup', 'sport', 'van'],
  motorcycle: ['sport', 'naked', 'scooter', 'dual', 'touring', 'cruiser'],
};

function text(value = '', label, maxLength) {
  if (typeof value !== 'string') throw new Error(`${label} debe ser texto.`);
  const trimmed = value.trim();
  if (maxLength !== undefined && [...trimmed].length > maxLength) {
    throw new Error(`${label} no puede superar los ${maxLength} caracteres.`);
  }
  return trimmed;
}

/** Normaliza la ficha al formato almacenado en vehicles/{plate}.profile. */
export function normalizeVehicleProfile(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('La ficha del vehículo no es válida.');
  }

  const { type } = input;
  if (type !== 'car' && type !== 'motorcycle') {
    throw new Error('El tipo de vehículo debe ser carro o moto.');
  }

  const brand = text(input.brand, 'La marca', 60);
  if (!brand) throw new Error('La marca es obligatoria.');

  const line = text(input.line, 'La línea', 60);
  const year = text(input.year, 'El modelo');
  if (year && !/^[0-9]{4}$/.test(year)) {
    throw new Error('El modelo debe ser un año de cuatro dígitos.');
  }

  const body = text(input.body, 'La carrocería');
  if (body && !BODIES[type].includes(body)) {
    throw new Error('La carrocería no es válida para este tipo de vehículo.');
  }

  const rawColor = typeof input.color === 'string' ? input.color.trim() : '';
  if (!/^#[0-9a-fA-F]{6}$/.test(rawColor)) {
    throw new Error('El color debe tener el formato #rrggbb.');
  }

  const nickname = text(input.nickname, 'El apodo', 60);
  return { type, brand, line, year, body, color: rawColor.toLowerCase(), nickname };
}
