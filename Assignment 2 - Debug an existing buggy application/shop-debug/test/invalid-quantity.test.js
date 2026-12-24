import test from 'node:test';
import assert from 'node:assert/strict';
import { server } from '../src/server.js';
import { getStock } from '../src/db.js';

test('POST /orders with an invalid quantity returns a clean 400', async (t) => {
  await new Promise((resolve) => server.listen(0, resolve));
  t.after(() => server.close());
  const url = `http://localhost:${server.address().port}/orders`;
  const before = await getStock('KB-01');

  for (const quantity of [-1, 'abc', 0, 1.5]) {
    const res = await fetch(url, {
      method: 'POST',
      body: JSON.stringify({ items: [{ sku: 'KB-01', quantity }] }),
    });
    const body = await res.json();
    assert.equal(res.status, 400, `quantity ${quantity}`);
    assert.match(body.error, /invalid quantity/i);
    assert.deepEqual(Object.keys(body), ['error']);
    assert.equal(await getStock('KB-01'), before, `stock changed for quantity ${quantity}`);
  }
});
