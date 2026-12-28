import test from 'node:test';
import assert from 'node:assert/strict';
import { parseExpenseAmount } from './expenseAmount.js';

test('retains ungrouped amounts and accepts grouped pesos without truncation', () => {
  assert.equal(parseExpenseAmount('95000'), 95000);
  assert.equal(parseExpenseAmount('125.000'), 125000);
  assert.equal(parseExpenseAmount('125.000,50'), 125000.5);
  assert.equal(parseExpenseAmount('125000.50'), 125000.5);
});

test('rejects malformed, nonpositive and unsafe amounts', () => {
  for (const value of ['', '0', '-1', '12.34.000', '15,123', '1e5', '99999999999999999']) {
    assert.equal(parseExpenseAmount(value), null, value);
  }
});
