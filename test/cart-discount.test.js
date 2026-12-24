import test from 'node:test';
import assert from 'node:assert/strict';
import { Cart } from '../src/cart.js';

test('discount follows the cart after an item is removed', () => {
  const cart = new Cart();
  cart.addItem('KB-01');
  cart.addItem('MS-02');
  cart.applyPromo('SAVE10');
  cart.removeItem('MS-02');
  assert.equal(cart.total, 44.1);
});

test('discount follows the cart after an item is added', () => {
  const cart = new Cart();
  cart.addItem('KB-01');
  cart.applyPromo('SAVE10');
  cart.addItem('MS-02');
  assert.equal(cart.total, 61.65);
});
