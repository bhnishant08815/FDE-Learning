import http from 'node:http';
import { createOrder, fail, listOrders, ordersCreatedToday } from './orders.js';

function send(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => (data += chunk));
    req.on('end', () => {
      try { resolve(JSON.parse(data || '{}')); } catch { reject(fail(400, 'Body must be valid JSON')); }
    });
  });
}

export const server = http.createServer(async (req, res) => {
  try {
    if (!URL.canParse(req.url, 'http://localhost')) throw fail(400, 'Invalid URL');
    const url = new URL(req.url, 'http://localhost');
    if (req.method === 'POST' && url.pathname === '/orders') {
      const body = await readJson(req);
      if (!Array.isArray(body?.items) || !body.items.every((i) => i && typeof i === 'object')) {
        throw fail(400, 'items must be a list of { sku, quantity }');
      }
      const items = body.items.map((i) => ({ sku: i.sku, quantity: Number(i.quantity) }));
      return send(res, 201, await createOrder(items));
    }
    if (req.method === 'GET' && url.pathname === '/orders') {
      const page = Number(url.searchParams.get('page') ?? 1);
      return send(res, 200, listOrders({ page }));
    }
    if (req.method === 'GET' && url.pathname === '/orders/today') {
      return send(res, 200, ordersCreatedToday());
    }
    send(res, 404, { error: 'Not found' });
  } catch (err) {
    if (err.status) return send(res, err.status, { error: err.message });
    console.error(err); // details stay in the server log
    send(res, 500, { error: 'Internal error' });
  }
});

if (process.argv[1] && process.argv[1].endsWith('server.js')) {
  server.listen(3000, () => console.log('Shop app on http://localhost:3000'));
}
