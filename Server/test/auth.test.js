const test = require('node:test');
const assert = require('node:assert');
const User = require('../model/userModel');
const { registerUser } = require('../controllers/authController');

async function registerWhenTaken(keyPattern) {
  User.exists = async () => null;
  User.prototype.save = async () => { throw Object.assign(new Error('duplicate'), { code: 11000, keyPattern }); };
  const res = { status(code) { this.code = code; return this; }, json(body) { this.body = body; } };
  await registerUser({ body: { username: 'asha', email: 'asha@example.com', password: 'secret' } }, res);
  return [res.code, res.body.message];
}

test('a taken username is not reported as a taken email', async () => {
  assert.deepStrictEqual(await registerWhenTaken({ username: 1 }), [400, 'Username already taken']);
  assert.deepStrictEqual(await registerWhenTaken({ email: 1 }), [400, 'User already existed']);
});
