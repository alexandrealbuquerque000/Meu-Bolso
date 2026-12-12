import test from 'node:test';
import assert from 'node:assert/strict';
import { validarBackup } from './storage';

test('validarBackup saneia lançamento válido e arredonda centavos', () => {
  const backup = validarBackup({
    app: 'Meu Bolso Simples',
    entries: [{
      id: 'a1', type: 'expense', amount: 10.005, description: 'Mercado',
      category: 'mercado', paymentMethod: 'credit', date: '2026-12-05',
      paid: false, fixed: false,
    }],
  });
  assert.equal(backup?.entries.length, 1);
  assert.equal(backup?.entries[0].amount, 10.01);
});

test('validarBackup descarta inválidos sem derrubar os bons', () => {
  const backup = validarBackup({
    entries: [
      { id: 'ok', type: 'income', amount: 100, description: 'Salário', date: '2026-12-05' },
      { id: 'x', type: 'expense', amount: -5, description: 'Negativo', date: '2026-12-05' },
      { id: 'y', type: 'expense', amount: 5, description: 'Data falsa', date: '2026-02-31' },
      { id: 'z', type: 'outro', amount: 5, description: 'Tipo falso', date: '2026-12-05' },
      'lixo',
    ],
  });
  assert.deepEqual(backup?.entries.map((e) => e.id), ['ok']);
  assert.equal(backup?.entries[0].category, 'salario');
});

test('validarBackup rejeita arquivo que não é backup e deduplica ids', () => {
  assert.equal(validarBackup(null), null);
  assert.equal(validarBackup({ entries: 'não' }), null);
  const backup = validarBackup({
    entries: [
      { id: 'a', type: 'income', amount: 1, description: 'Um', date: '2026-01-01' },
      { id: 'a', type: 'income', amount: 2, description: 'Dois', date: '2026-01-02' },
    ],
  });
  assert.equal(new Set(backup?.entries.map((e) => e.id)).size, 2);
});
