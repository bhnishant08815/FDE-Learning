import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { server } from '../src/server.js';

// http.request, not fetch, so odd paths such as "//" are sent unchanged
const call = (method, path, body) => new Promise((resolve, reject) => {
  const req = http.request({ port: server.address().port, method, path }, (res) => {
    let data = '';
    res.on('data', (c) => (data += c));
    res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(data) }));
  });
  req.setTimeout(2000, () => req.destroy(new Error('no response')));
  req.on('error', reject);
  req.end(body);
});
const order = (items) => JSON.stringify({ items });

test('errors have the right status and never expose internals', async (t) => {
  await new Promise((resolve) => server.listen(0, resolve));
  t.after(() => server.close());
  const cases = [
    ['out of stock', 409, 'POST', '/orders', order([{ sku: 'HD-03', quantity: 2 }])],
    ['unknown product', 400, 'POST', '/orders', order([{ sku: 'NOPE', quantity: 1 }])],
    ['bad JSON', 400, 'POST', '/orders', '{oops'],
    ['no items', 400, 'POST', '/orders', '{}'],
    ['null body', 400, 'POST', '/orders', 'null'],
    ['null item', 400, 'POST', '/orders', order([null])],
    ['empty order', 400, 'POST', '/orders', order([])],
    ['page 0', 400, 'GET', '/orders?page=0'],
    ['page abc', 400, 'GET', '/orders?page=abc'],
    ['bad url', 400, 'GET', '//'],
  ];
  for (const [name, status, ...args] of cases) {
    await t.test(name, async () => {
      const res = await call(...args);
      assert.equal(res.status, status);
      assert.deepEqual(Object.keys(res.body), ['error']);
    });
  }
});
