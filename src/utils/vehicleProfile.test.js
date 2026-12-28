import assert from 'node:assert/strict';
import { test } from 'node:test';
import { normalizeVehicleProfile } from './vehicleProfile.js';

const car = { type: 'car', brand: 'Mazda', color: '#abcdef' };
const empty = { line: '', year: '', body: '', nickname: '' };

function rejectsProfile(input, message) {
  assert.throws(() => normalizeVehicleProfile(input), { name: 'Error', message });
}

test('normaliza a los siete campos sin modificar la entrada', () => {
  const input = Object.freeze({ ...car, brand: ' Mazda ', color: ' #ABCDEF ', line: ' 3 ', nickname: ' Azul ', plate: 'ABC123' });
  assert.deepEqual(normalizeVehicleProfile(input), { ...car, ...empty, line: '3', nickname: 'Azul' });
  assert.deepEqual(normalizeVehicleProfile(car), { ...car, ...empty });
});

test('requiere tipo, marca y color; el color debe tener seis dígitos hexadecimales', () => {
  rejectsProfile(null, 'La ficha del vehículo no es válida.');
  rejectsProfile({ ...car, type: 'truck' }, 'El tipo de vehículo debe ser carro o moto.');
  rejectsProfile({ ...car, brand: '  ' }, 'La marca es obligatoria.');
  for (const color of [undefined, '', '#abc', 'abcdef', '#abcdef00', '#abcdeg']) {
    rejectsProfile({ ...car, color }, 'El color debe tener el formato #rrggbb.');
  }
});

test('línea, modelo y apodo son opcionales; el modelo no vacío tiene cuatro dígitos', () => {
  assert.deepEqual(normalizeVehicleProfile({ ...car, year: ' 2001 ', line: ' ', nickname: '' }), { ...car, ...empty, year: '2001' });
  for (const year of ['123', '12345', '20X4', '２０２４']) {
    rejectsProfile({ ...car, year }, 'El modelo debe ser un año de cuatro dígitos.');
  }
  rejectsProfile({ ...car, year: 2024 }, 'El modelo debe ser texto.');
  rejectsProfile({ ...car, line: null }, 'La línea debe ser texto.');
});

test('marca, línea y apodo admiten 60 caracteres y rechazan 61', () => {
  for (const [field, label] of [['brand', 'La marca'], ['line', 'La línea'], ['nickname', 'El apodo']]) {
    for (const char of ['á', '🚙']) {
      const value = char.repeat(60);
      assert.deepEqual(normalizeVehicleProfile({ ...car, [field]: value }), { ...car, ...empty, [field]: value });
      rejectsProfile({ ...car, [field]: value + char }, `${label} no puede superar los 60 caracteres.`);
    }
  }
});

test('la carrocería es opcional y depende del tipo de vehículo', () => {
  for (const [type, bodies] of [
    ['car', ['', 'sedan', 'hatchback', 'suv', 'pickup', 'sport', 'van']],
    ['motorcycle', ['', 'sport', 'naked', 'scooter', 'dual', 'touring', 'cruiser']],
  ]) {
    for (const body of bodies) {
      assert.deepEqual(normalizeVehicleProfile({ ...car, type, body }), { ...car, ...empty, type, body });
    }
  }
  for (const [type, body] of [['car', 'scooter'], ['motorcycle', 'pickup'], ['motorcycle', 'otra']]) {
    rejectsProfile({ ...car, type, body }, 'La carrocería no es válida para este tipo de vehículo.');
  }
});
