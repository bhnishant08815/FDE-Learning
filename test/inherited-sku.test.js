import test from 'node:test';
import assert from 'node:assert/strict';
import { createOrder } from '../src/orders.js';

test('inherited object keys are not products', async () => {
  for (const sku of ['toString', '__proto__', 'constructor']) {
    await assert.rejects(createOrder([{ sku, quantity: 1000 }]), /Unknown product/);
  }
});
