import { arrayUnion, doc, runTransaction } from 'firebase/firestore';
import { MAX_VEHICLES_ERROR_MSG, MAX_VEHICLES_PER_USER } from '../utils/constants.js';
import { isValidPlate } from '../utils/validationUtils.js';
import { normalizeVehicleProfile } from '../utils/vehicleProfile.js';

const unavailable = 'Este vehículo ya está registrado por otro usuario. Contactá al administrador para solicitar acceso compartido.';
const cannotEdit = 'Ya no podés editar la ficha de este vehículo.';

export class GarageError extends Error {}

const isAuthorized = (vehicle, uid) => Array.isArray(vehicle?.authorizedUsers) && vehicle.authorizedUsers.includes(uid);

export function describeGarageVehicle(vehicle, uid) {
  if (vehicle && vehicle.ownerId === uid) return { access: 'owner', profile: vehicle.profile };
  if (isAuthorized(vehicle, uid)) return { access: 'shared', profile: vehicle.profile };
  return { access: 'unavailable' };
}

export function selectGaragePlate(plates, selection) {
  return plates.includes(selection) ? selection : plates[0] ?? '';
}

export function vehicleDisplayName(plate, profile) {
  return profile?.nickname || [profile?.brand, profile?.line].filter(Boolean).join(' ') || plate;
}

function normalizeProfile(draft) {
  try {
    return normalizeVehicleProfile(draft);
  } catch (error) {
    throw new GarageError(error.message);
  }
}

export async function saveGarageVehicle(firestore, { uid, mode, plate: input, draft }, transact = runTransaction) {
  // Existing plates are document IDs; never transform one while editing its profile.
  const plate = mode === 'edit' ? input : input.trim().toUpperCase();
  if (mode !== 'edit' && !isValidPlate(plate)) {
    throw new GarageError('La placa ingresada no es válida. Solo se permiten letras y números.');
  }
  const userRef = doc(firestore, 'users', uid);
  const vehicleRef = doc(firestore, 'vehicles', plate);

  try {
    return await transact(firestore, async (transaction) => {
      const user = (await transaction.get(userRef)).data();
      const plates = user?.vehicles ?? [];
      const listed = plates.includes(plate);
      if (mode === 'edit' && !listed) throw new GarageError(cannotEdit);
      if (mode !== 'edit' && !listed && plates.length >= MAX_VEHICLES_PER_USER) {
        throw new GarageError(MAX_VEHICLES_ERROR_MSG);
      }
      const vehicle = (await transaction.get(vehicleRef)).data();

      if (mode === 'edit') {
        if (vehicle?.ownerId !== uid) throw new GarageError(cannotEdit);
        transaction.update(vehicleRef, { profile: normalizeProfile(draft) });
        return { plate, action: 'updated' };
      }

      if (vehicle) {
        if (!isAuthorized(vehicle, uid)) throw new GarageError(unavailable);
        if (listed) return { plate, action: 'already-linked' };
      } else {
        if (mode === 'link') {
          throw new GarageError('No encontramos esta placa en el registro. Usá Registrar vehículo para darla de alta.');
        }
        transaction.set(vehicleRef, {
          plate,
          ownerId: uid,
          authorizedUsers: [uid],
          createdAt: new Date().toISOString(),
          profile: normalizeProfile(draft),
        });
      }
      if (!listed) transaction.update(userRef, { vehicles: arrayUnion(plate) });
      return { plate, action: vehicle ? 'linked' : 'created' };
    });
  } catch (error) {
    if (error.code === 'permission-denied') throw new GarageError(mode === 'edit' ? cannotEdit : unavailable);
    throw error;
  }
}
