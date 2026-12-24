import test from 'node:test';
import assert from 'node:assert/strict';
import { createOrder } from '../src/orders.js';
import { getStock, orders } from '../src/db.js';

test('two simultaneous orders for the last unit: one succeeds, one is out of stock', async () => {
  const order = () => createOrder([{ sku: 'HD-03', quantity: 1 }]);
  const results = await Promise.allSettled([order(), order()]);

  assert.deepEqual(results.map((r) => r.status).sort(), ['fulfilled', 'rejected']);
  assert.match(results.find((r) => r.status === 'rejected').reason.message, /Not enough stock/);
  assert.equal(orders.length, 1);
  assert.equal(await getStock('HD-03'), 0);
});
