import test from 'node:test';
import assert from 'node:assert/strict';
import { Cart } from '../src/cart.js';

test('inherited object keys are not products or promo codes', () => {
  const cart = new Cart();
  assert.throws(() => cart.addItem('toString'), /Unknown product/);
  assert.throws(() => cart.applyPromo('toString'), /Invalid promo code/);
});
