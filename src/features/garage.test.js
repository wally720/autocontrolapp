import test from 'node:test';
import assert from 'node:assert/strict';
import { initializeApp } from 'firebase/app';
import { arrayUnion, getFirestore } from 'firebase/firestore';
import { describeGarageVehicle, saveGarageVehicle, selectGaragePlate, vehicleDisplayName } from './garage.js';

// Only construct references and transforms; this transaction double never contacts Firebase.
const db = getFirestore(initializeApp({ projectId: 'garage-unit-test' }, 'garage-unit-test'));
const uid = 'driver';
const draft = { type: 'motorcycle', brand: ' Honda ', color: '#AA42CC' };
const profile = { type: 'motorcycle', brand: 'Honda', line: '', year: '', body: '', color: '#aa42cc', nickname: '' };
const plate = 'ABC123';
const userPath = `users/${uid}`;
const vehiclePath = `vehicles/${plate}`;
const linkWrite = ['update', userPath, { vehicles: arrayUnion(plate) }];
const otherOwner = { ownerId: 'other', authorizedUsers: ['other'], profile };

function fixture({ plates = [], vehicle, denied = false } = {}) {
  const writes = [];
  const reads = [];
  let transactions = 0;
  const records = { [userPath]: { vehicles: plates }, [vehiclePath]: vehicle };
  const run = async (store, callback) => {
    assert.equal(store, db);
    transactions++;
    const pending = [];
    const result = await callback({
      get: async ({ path }) => {
        assert.equal(pending.length, 0, 'transaction reads precede all writes');
        reads.push(path);
        if (path === vehiclePath && denied) throw Object.assign(new Error('private'), { code: 'permission-denied' });
        return { data: () => records[path] };
      },
      set: ({ path }, data) => pending.push(['set', path, data]),
      update: ({ path }, data) => pending.push(['update', path, data]),
    });
    writes.push(...pending);
    return result;
  };
  return {
    writes, reads, count: () => transactions,
    save: (input = {}) => saveGarageVehicle(db, { mode: 'add', uid, plate, draft, ...input }, run),
  };
}

test('registers a normalized vehicle and appends its plate in the same transaction', async () => {
  const f = fixture({ plates: ['OTHER'] });
  assert.deepEqual(await f.save({ plate: ' abc123 ' }), { plate, action: 'created' });
  assert.deepEqual(f.reads, [userPath, vehiclePath]);
  assert.equal(f.count(), 1);
  const [creation, append] = f.writes;
  assert.equal(f.writes.length, 2);
  const { createdAt, ...data } = creation[2];
  assert.equal(new Date(createdAt).toISOString(), createdAt);
  assert.deepEqual([creation[0], creation[1], data], ['set', vehiclePath, { plate, ownerId: uid, authorizedUsers: [uid], profile }]);
  assert.deepEqual(append, linkWrite);
});

test('rejects invalid plate before opening a transaction, and invalid required or optional profile fields without writes', async () => {
  const invalidPlate = fixture();
  await assert.rejects(invalidPlate.save({ plate: 'AB-123' }), { message: 'La placa ingresada no es válida. Solo se permiten letras y números.' });
  assert.equal(invalidPlate.count(), 0);
  assert.deepEqual(invalidPlate.writes, []);
  for (const [fields, message] of [
    [{ type: '' }, 'El tipo de vehículo debe ser carro o moto.'],
    [{ brand: ' ' }, 'La marca es obligatoria.'],
    [{ color: '' }, 'El color debe tener el formato #rrggbb.'],
    [{ year: '99' }, 'El modelo debe ser un año de cuatro dígitos.'],
    [{ body: 'pickup' }, 'La carrocería no es válida para este tipo de vehículo.'],
  ]) {
    const f = fixture();
    await assert.rejects(f.save({ draft: { ...draft, ...fields } }), { message });
    assert.deepEqual(f.writes, []);
  }
});

test('uses the latest stored plate limit without touching the central record', async () => {
  for (const mode of ['add', 'link']) {
    const f = fixture({ plates: ['FIRST', 'SECOND'] });
    await assert.rejects(f.save({ mode }), { message: 'Solo puedes tener un máximo de 2 placas.' });
    assert.deepEqual(f.reads, [userPath]);
    assert.deepEqual(f.writes, []);
  }
});

test('reattaches only the plate for authorized vehicles, including legacy vehicles; repeats are idempotent', async () => {
  for (const [mode, vehicle] of [
    ['add', { ...otherOwner, authorizedUsers: ['other', uid] }],
    ['link', { ownerId: 'other', authorizedUsers: ['other', uid] }],
  ]) {
    const f = fixture({ vehicle });
    assert.deepEqual(await f.save({ mode, draft: undefined }), { plate, action: 'linked' });
    assert.deepEqual(f.writes, [linkWrite]);
    const repeat = fixture({ plates: [plate, 'SECOND'], vehicle });
    assert.deepEqual(await repeat.save({ mode }), { plate, action: 'already-linked' });
    assert.deepEqual(repeat.writes, []);
  }
});

test('an unshared legacy plate and a private plate both produce the unavailable message without writes', async () => {
  for (const f of [fixture({ vehicle: { ...otherOwner, profile: undefined } }), fixture({ denied: true })]) {
    await assert.rejects(f.save(), { message: 'Este vehículo ya está registrado por otro usuario. Contactá al administrador para solicitar acceso compartido.' });
    assert.deepEqual(f.writes, []);
  }
});

test('linking does not create an unregistered plate', async () => {
  const f = fixture();
  await assert.rejects(f.save({ mode: 'link' }), { message: 'No encontramos esta placa en el registro. Usá Registrar vehículo para darla de alta.' });
  assert.deepEqual(f.writes, []);
});

test('completion and editing write only the normalized profile, even when the garage is full', async () => {
  for (const existing of [undefined, profile]) {
    const f = fixture({ plates: [plate, 'SECOND'], vehicle: { ownerId: uid, authorizedUsers: [uid], profile: existing } });
    assert.deepEqual(await f.save({ mode: 'edit', draft: { ...draft, year: ' 2026 ', body: 'naked' } }), { plate, action: 'updated' });
    assert.deepEqual(f.writes, [['update', vehiclePath, { profile: { ...profile, year: '2026', body: 'naked' } }]]);
  }
});

test('editing does not write for shared, missing, or unlisted vehicles', async () => {
  for (const options of [
    { plates: [plate], vehicle: { ...otherOwner, authorizedUsers: ['other', uid] } },
    { plates: [plate] },
    { vehicle: { ownerId: uid, authorizedUsers: [uid], profile } },
  ]) {
    const f = fixture(options);
    await assert.rejects(f.save({ mode: 'edit' }), { message: 'Ya no podés editar la ficha de este vehículo.' });
    assert.deepEqual(f.writes, []);
  }
});

test('garage details distinguish owner, shared, and unavailable without revealing another user’s profile', () => {
  assert.deepEqual(describeGarageVehicle({ ownerId: uid }, uid), { access: 'owner', profile: undefined });
  assert.deepEqual(describeGarageVehicle({ ...otherOwner, authorizedUsers: [uid] }, uid), { access: 'shared', profile });
  assert.deepEqual(describeGarageVehicle(otherOwner, uid), { access: 'unavailable' });
  assert.deepEqual(describeGarageVehicle(undefined, uid), { access: 'unavailable' });
});

test('selection stays on a listed plate, otherwise falls back to the first plate or none', () => {
  assert.equal(selectGaragePlate([plate, 'SECOND'], 'SECOND'), 'SECOND');
  assert.equal(selectGaragePlate([plate], 'SECOND'), plate);
  assert.equal(selectGaragePlate([], 'SECOND'), '');
});

test('the vehicle name prefers nickname, then brand and line, then the plate', () => {
  assert.equal(vehicleDisplayName(plate, { ...profile, line: 'CB', nickname: 'La viajera' }), 'La viajera');
  assert.equal(vehicleDisplayName(plate, { ...profile, line: 'CB' }), 'Honda CB');
  assert.equal(vehicleDisplayName(plate, profile), 'Honda');
  assert.equal(vehicleDisplayName(plate), plate);
});
