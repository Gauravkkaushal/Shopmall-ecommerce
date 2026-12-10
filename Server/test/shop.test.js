const test = require('node:test');
const assert = require('node:assert');
const bcrypt = require('bcrypt');
const User = require('../model/userModel');
const Product = require('../model/productModel');
const Cart = require('../model/cartModel');
const { loginUser } = require('../controllers/authController');
const { addCart } = require('../controllers/cartController');

const call = async (handler, req) => {
  const res = { status(code) { this.code = code; return this; }, json(body) { this.body = body; } };
  await handler(req, res);
  return [res.code, res.body.message];
};

test('sign-in stops guesses after ten tries, for that email only, even with the right password', async () => {
  process.env.JWT_SECRET = 'test';
  const user = { _id: '1', username: 'asha', role: 'USER', password: await bcrypt.hash('right', 4) };
  User.findOne = () => ({ select: () => ({ lean: async () => user }) });
  const login = (email, password) => call(loginUser, { body: { email, password } });

  // A good sign-in clears earlier misses
  for (let i = 0; i < 9; i++) assert.equal((await login('asha@example.com', 'wrong'))[0], 401);
  assert.equal((await login('asha@example.com', 'right'))[0], 200);

  // All at once, as a script would
  const codes = (await Promise.all(Array.from({ length: 12 }, () => login('asha@example.com', 'wrong')))).map(([code]) => code);
  assert.deepEqual(codes, [...Array(10).fill(401), 429, 429]);
  assert.deepEqual(await login('asha@example.com', 'right'), [429, 'Too many sign-in attempts. Try again in 15 minutes.']);
  assert.equal((await login('ravi@example.com', 'right'))[0], 200);

  const { now } = Date;
  Date.now = () => now() + 15 * 60 * 1000;
  assert.equal((await login('asha@example.com', 'right'))[0], 200);
  Date.now = now;
});

test('the cart cannot hold more than the stock', async () => {
  const productId = '64b000000000000000000001';
  const add = (stock, quantity, inCart) => {
    Product.findById = async () => (stock === null ? null : new Product({ stock }));
    Cart.findOne = async () => (inCart ? { items: [{ productId, quantity: inCart }], save: async () => {} } : null);
    Cart.prototype.save = async () => {};
    return call(addCart, { body: { productId, quantity }, user: { id: '64b000000000000000000002' } });
  };
  assert.deepEqual(await add(0, 1), [409, 'This product is out of stock.']);
  assert.deepEqual(await add(2, 3), [409, 'Only 2 in stock.']);
  assert.deepEqual(await add(2, 1, 2), [409, 'Only 2 in stock, and 2 already in your cart.']);
  assert.equal((await add(2, 1, 1))[0], 200);
  assert.equal((await add(2, 2))[0], 200);
  // Products saved before stock existed get the model's default of 10
  assert.equal((await add(undefined, 10))[0], 200);
  assert.equal((await add(undefined, 11))[0], 409);
  assert.equal((await add(null, 1))[0], 404);
});
