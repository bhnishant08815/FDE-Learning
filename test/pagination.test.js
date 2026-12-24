import test from 'node:test';
import assert from 'node:assert/strict';
import { createOrder, listOrders } from '../src/orders.js';

test('page 1 has the first orders and page 2 has the next ones', async () => {
  for (let i = 0; i < 6; i++) await createOrder([{ sku: 'KB-01', quantity: 1 }]);
  const ids = (page) => listOrders({ page }).map((o) => o.id);
  assert.deepEqual(ids(1), [1, 2, 3, 4, 5]);
  assert.deepEqual(ids(2), [6]);
});
