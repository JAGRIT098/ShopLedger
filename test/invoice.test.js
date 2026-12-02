const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function figures(items, coupon) {
  return {
    invoice: invoice.computeInvoiceFigures({ items, coupon }),
    checkout: pricing.computeTotals(items, coupon)
  };
}

test('invoice matches checkout for mixed slabs and capped coupon', () => {
  const items = [
    { id: 1, name: 'Rice', price: 1120, qty: 2, hsn: '1508' },
    { id: 2, name: 'Butter', price: 260, qty: 1, hsn: '0405' }
  ];
  const { invoice: actual, checkout } = figures(items, 'SAVE10');
  assert.deepEqual([actual.subtotal, actual.discount, actual.tax, actual.cgst, actual.sgst, actual.total],
    [checkout.subtotal, checkout.discount, checkout.tax, checkout.cgst, checkout.sgst, checkout.total]);
  assert.deepEqual(actual.rows.map(row => [row.gstPercent, row.lineTax]),
    checkout.lines.map(line => [line.gstPercent, line.tax]));
});

test('mixed 5% and 12% HSN lines use their slabs on invoice', () => {
  const { invoice: actual, checkout } = figures([
    { id: 1, name: 'Dal', price: 165, qty: 2, hsn: '0713' },
    { id: 2, name: 'Butter', price: 260, qty: 1, hsn: '0405' }
  ], '');
  assert.deepEqual([actual.subtotal, actual.discount, actual.tax, actual.cgst, actual.sgst, actual.total], [590, 0, 47.7, 23.85, 23.85, 637.7]);
  assert.deepEqual(actual.rows.map(row => [row.gstPercent, row.lineTax]), [[5, 16.5], [12, 31.2]]);
  assert.deepEqual([checkout.tax, checkout.total], [47.7, 637.7]);
});

test('SAVE10 discount is applied before invoice tax', () => {
  const { invoice: actual, checkout } = figures([
    { id: 1, name: 'Rice', price: 640, qty: 1, hsn: '1006' },
    { id: 2, name: 'Oil', price: 190, qty: 2, hsn: '1512' }
  ], 'SAVE10');
  assert.deepEqual([actual.subtotal, actual.discount, actual.tax, actual.cgst, actual.sgst, actual.total], [1020, 102, 45.9, 22.95, 22.95, 963.9]);
  assert.deepEqual(actual.rows.map(row => [row.gstPercent, row.lineTax]), [[5, 28.8], [5, 17.1]]);
  assert.deepEqual([checkout.discount, checkout.tax, checkout.total], [102, 45.9, 963.9]);
});

test('invoice SAVE10 respects the discount cap', () => {
  const { invoice: actual, checkout } = figures([
    { id: 1, name: 'Oil', price: 1120, qty: 2, hsn: '1508' }
  ], 'SAVE10');
  assert.deepEqual([actual.subtotal, actual.discount, actual.tax, actual.cgst, actual.sgst, actual.total], [2240, 150, 104.5, 52.25, 52.25, 2194.5]);
  assert.deepEqual(actual.rows.map(row => [row.gstPercent, row.lineTax]), [[5, 104.5]]);
  assert.deepEqual([checkout.discount, checkout.tax, checkout.total], [150, 104.5, 2194.5]);
});

test('CURRENT BEHAVIOUR: 18% lines without coupon match checkout', () => {
  const { invoice: actual, checkout } = figures([
    { id: 1, name: 'Tea', price: 140, qty: 1, hsn: '0902' },
    { id: 2, name: 'Sherbet', price: 180, qty: 2, hsn: '2106' }
  ], '');
  assert.deepEqual([actual.subtotal, actual.discount, actual.tax, actual.cgst, actual.sgst, actual.total], [500, 0, 90, 45, 45, 590]);
  assert.deepEqual(actual.rows.map(row => [row.gstPercent, row.lineTax]), [[18, 25.2], [18, 64.8]]);
  assert.deepEqual([checkout.tax, checkout.total], [90, 590]);
});
