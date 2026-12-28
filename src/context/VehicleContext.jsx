import { createContext, useEffect, useMemo, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { firestore } from '../config/firebase';
import { describeGarageVehicle, selectGaragePlate } from '../features/garage';
import { useAuth } from './AuthContext';

const VehicleContext = createContext();
const emptyGarage = { vehicles: [], vehicleDetails: new Map(), garageLoading: false, garageError: '' };

export const VehicleProvider = ({ children }) => {
  const { currentUser } = useAuth();
  const uid = currentUser?.uid;
  // Account changes must also clear selection and any state derived from it by consumers.
  return <AccountVehicles key={uid ?? ''} uid={uid}>{children}</AccountVehicles>;
};

function AccountVehicles({ uid, children }) {
  const [garage, setGarage] = useState(() => ({ ...emptyGarage, garageLoading: Boolean(uid) }));
  const [selection, setSelectedVehicle] = useState('');
  const selectedVehicle = selectGaragePlate(garage.vehicles, selection);

  useEffect(() => {
    if (!garage.garageLoading && selectedVehicle !== selection) setSelectedVehicle(selectedVehicle);
  }, [garage.garageLoading, selectedVehicle, selection]);

  useEffect(() => {
    if (!uid) return;
    let active = true;
    const subscriptions = new Map();
    const stopWatching = (plate, subscription) => {
      subscriptions.delete(plate);
      subscription.stop();
    };

    // Auth provides the UID; observe its document directly so an Auth profile
    // callback from a previous session cannot change this account's plates.
    const stopUser = onSnapshot(doc(firestore, 'users', uid), (snapshot) => {
      if (!active) return;
      const plates = snapshot.data()?.vehicles;
      const vehicles = Array.isArray(plates) ? plates.filter((plate) => typeof plate === 'string' && plate !== '') : emptyGarage.vehicles;
      for (const [plate, subscription] of subscriptions) {
        if (!vehicles.includes(plate)) stopWatching(plate, subscription);
      }
      setGarage((current) => ({
        vehicles,
        vehicleDetails: new Map([...current.vehicleDetails].filter(([plate]) => vehicles.includes(plate))),
        garageLoading: false,
        garageError: '',
      }));

      for (const plate of vehicles) {
        if (subscriptions.has(plate)) continue;
        const subscription = { stop() {} };
        subscriptions.set(plate, subscription);
        const publish = (details) => {
          if (!active || subscriptions.get(plate) !== subscription) return;
          setGarage((current) => ({ ...current, vehicleDetails: new Map(current.vehicleDetails).set(plate, details) }));
        };
        // Keep legacy plate strings in the selector without interpreting a slash as a document path.
        if (plate.includes('/')) {
          publish({ access: 'unavailable' });
          continue;
        }
        subscription.stop = onSnapshot(doc(firestore, 'vehicles', plate), { includeMetadataChanges: true }, (vehicle) => {
          // Firestore's document cache is shared by sessions. Show a fiche
          // only after the server has authorized this account's subscription.
          if (!vehicle.metadata.fromCache) publish(describeGarageVehicle(vehicle.data(), uid));
        }, (error) => publish({ access: error.code === 'permission-denied' ? 'unavailable' : 'error' }));
      }
    }, () => {
      if (!active) return;
      for (const [plate, subscription] of subscriptions) stopWatching(plate, subscription);
      setGarage({ ...emptyGarage, garageError: 'No pudimos cargar tus placas. Recargá la página para volver a intentarlo.' });
    });

    return () => {
      active = false;
      stopUser();
      for (const [plate, subscription] of subscriptions) stopWatching(plate, subscription);
    };
  }, [uid]);

  const value = useMemo(() => ({
    ...garage,
    selectedVehicle,
    setSelectedVehicle,
  }), [garage, selectedVehicle]);

  return <VehicleContext.Provider value={value}>{children}</VehicleContext.Provider>;
}

export default VehicleContext;
