import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateRows } from '../src/validate.ts';
import { localDate, addDays } from '../src/dates.ts';

const oats = {
  product_id: 'p_1',
  supermarket_id: 'mercado_azul',
  supermarket_name: 'Mercado Azul',
  code: '000123',
  receipt_name: 'BROWN RICE 1KG',
  display_name: null,
  size_value: 1000,
  size_unit: 'g',
  last_price_minor: 200,
  price_per: 'each',
  currency: 'GBP',
  last_price_is_reduced: false,
  last_purchased_on: '2026-01-10',
};
const purchase = { purchase_id: '1:p_1', product_id: 'p_1', purchased_on: '2026-01-10', quantity: 2, weight_g: null };

test('accepts valid rows', () => {
  assert.deepEqual(validateRows('products', [oats, { ...oats, product_id: 'p_2', code: null, size_value: null, size_unit: null }]), []);
  assert.deepEqual(validateRows('purchases', [purchase, { ...purchase, purchase_id: '2:p_1', weight_g: 350 }]), []);
});

test('reports each kind of problem', () => {
  const problems = validateRows('products', [
    { ...oats, product_id: 'a', last_purchased_on: '10/01/2026' },
    { ...oats, product_id: 'b', size_unit: 'oz' },
    { ...oats, product_id: 'c', receipt_name: undefined },
    { ...oats, product_id: 'd', last_price_minor: 1.5 },
    { ...oats, product_id: 'e', code: 123 },
    { ...oats, product_id: 'f', total: 1 },
  ]);
  assert.equal(problems.length, 6, problems.join('\n'));
});

test('rejects repeated keys and out-of-range numbers', () => {
  assert.match(validateRows('purchases', [purchase, purchase]).join(), /repeats the key/);
  assert.match(validateRows('purchases', [{ ...purchase, quantity: 0 }]).join(), /below 1/);
});

test('rejects an unknown dataset', () => {
  assert.deepEqual(validateRows('nope', []), ['unknown dataset nope']);
});

test('local dates', () => {
  const d = new Date(2026, 11, 31, 23, 30);
  assert.equal(localDate(d), '2026-12-31');
  assert.equal(addDays(1, d), '2027-01-01');
  assert.equal(addDays(-31, d), '2026-11-30');
});
