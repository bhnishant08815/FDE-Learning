import { takeStock, orders } from './db.js';
import { products } from './db.js';

// items: [{ sku, quantity }]
export async function createOrder(items, now = new Date()) {
  // check every item before any stock is written
  if (items.some(({ quantity }) => !Number.isInteger(quantity) || quantity < 1)) {
    throw Object.assign(new Error('Invalid quantity: it must be a positive whole number'), { status: 400 });
  }
  for (const { sku, quantity } of items) {
    if (!Object.hasOwn(products, sku)) throw new Error(`Unknown product: ${sku}`);
    if (!(await takeStock(sku, quantity))) throw new Error(`Not enough stock for ${sku}`);
  }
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
  const offset = (page - 1) * size;
  return orders.slice(offset, offset + size);
}

export function ordersCreatedToday(now = new Date()) {
  const today = now.toISOString().slice(0, 10); // UTC day
  return orders.filter((o) => o.createdAt.startsWith(today));
}
