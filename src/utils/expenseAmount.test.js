import test from 'node:test';
import assert from 'node:assert/strict';
import { parseExpenseAmount, acceptAmountEdit } from './expenseAmount.js';

test('typing or pasting text never replaces the current numeric draft', () => {
  assert.equal(acceptAmountEdit('', 'sda'), '');
  for (const invalid of ['12a', '12 34', '1e5', '-12', '$125.000', '12..', '1,,2', '12,3.4']) {
    assert.equal(acceptAmountEdit('12', invalid), '12');
  }
  for (const numeric of ['', '1', '125.', '125.0', '125.000', '125.000,', '125.000,50', '12.50']) {
    assert.equal(acceptAmountEdit('12', numeric), numeric);
  }
});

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
