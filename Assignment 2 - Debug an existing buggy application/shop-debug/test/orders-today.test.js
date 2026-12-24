import test from 'node:test';
import assert from 'node:assert/strict';
import { createOrder, ordersCreatedToday } from '../src/orders.js';

// a server that is not in UTC (UTC+05:30)
process.env.TZ = 'Asia/Kolkata';

test('"today" is the current UTC day, not the server local day', async () => {
  const item = [{ sku: 'KB-01', quantity: 1 }];
  const yesterday = await createOrder(item, new Date('2026-03-09T23:59:00Z'));
  const morning = await createOrder(item, new Date('2026-03-10T10:00:00Z'));

  const today = ordersCreatedToday(new Date('2026-03-10T19:00:00Z'));

  assert.deepEqual(today.map((o) => o.id), [morning.id], `expected only ${morning.id}, not ${yesterday.id}`);
});
