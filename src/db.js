// A tiny in-memory "database". The small delays imitate a real network call.
const tick = () => new Promise((resolve) => setTimeout(resolve, 5));

const stock = { 'KB-01': 10, 'MS-02': 5, 'HD-03': 1 };
export const products = {
  'KB-01': { sku: 'KB-01', name: 'Keyboard', price: 49.0 },
  'MS-02': { sku: 'MS-02', name: 'Mouse', price: 19.5 },
  'HD-03': { sku: 'HD-03', name: 'Headset (last one)', price: 89.0 },
};

export async function getStock(sku) {
  await tick();
  return stock[sku];
}

// Takes stock for the whole order or for none of it. Returns the sku that ran out, or null.
// No await between check and write, so two orders cannot both take the same unit.
export async function takeStock(items) {
  await tick();
  const left = { ...stock };
  for (const { sku, quantity } of items) {
    if (left[sku] < quantity) return sku;
    left[sku] -= quantity;
  }
  Object.assign(stock, left);
  return null;
}

export const orders = [];
