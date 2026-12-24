import { takeStock, orders } from './db.js';
import { products } from './db.js';

// An error the client may see: its message is sent as is with this status.
export const fail = (status, message) => Object.assign(new Error(message), { status });

// items: [{ sku, quantity }]
export async function createOrder(items, now = new Date()) {
  if (items.length === 0) throw fail(400, 'An order needs at least one item');
  // check every item before any stock is written
  if (items.some(({ quantity }) => !Number.isInteger(quantity) || quantity < 1)) {
    throw fail(400, 'Invalid quantity: it must be a positive whole number');
  }
  for (const { sku } of items) {
    if (!Object.hasOwn(products, sku)) throw fail(400, `Unknown product: ${sku}`);
  }
  const missing = await takeStock(items);
  if (missing) throw fail(409, `Not enough stock for ${missing}`);
  const total = items.reduce((sum, { sku, quantity }) => sum + products[sku].price * quantity, 0);
  const order = {
    id: orders.length + 1,
    items,
    total: Math.round(total * 100) / 100,
    createdAt: now.toISOString(),
    // one entry per unit, so the warehouse can pick them
    pickList: items.flatMap(({ sku, quantity }) => new Array(quantity).fill(sku)),
  };
  orders.push(order);
  return order;
}

// Pages start at 1.
export function listOrders({ page = 1, size = 5 } = {}) {
  if (!Number.isInteger(page) || page < 1) throw fail(400, 'Invalid page: it must be 1 or more');
  const offset = (page - 1) * size;
  return orders.slice(offset, offset + size);
}

export function ordersCreatedToday(now = new Date()) {
  const today = now.toISOString().slice(0, 10); // UTC day
  return orders.filter((o) => o.createdAt.startsWith(today));
}
