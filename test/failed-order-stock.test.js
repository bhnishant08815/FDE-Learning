import test from 'node:test';
import assert from 'node:assert/strict';
import { createOrder } from '../src/orders.js';
import { getStock } from '../src/db.js';

test('a refused order takes no stock', async () => {
  for (const second of [{ sku: 'HD-03', quantity: 2 }, { sku: 'NOPE', quantity: 1 }]) {
    await assert.rejects(createOrder([{ sku: 'KB-01', quantity: 1 }, second]));
    assert.equal(await getStock('KB-01'), 10);
  }
});

test('the same product on two lines cannot exceed stock', async () => {
  await assert.rejects(createOrder([{ sku: 'MS-02', quantity: 3 }, { sku: 'MS-02', quantity: 3 }]), /Not enough stock/);
  assert.equal(await getStock('MS-02'), 5);
});
