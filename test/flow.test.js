const test = require('node:test');
const assert = require('node:assert');
const { createRequest, setPrice, move } = require('../lib/flow');
const base = () => createRequest({ name: 'Test Client', email: 'client@example.com', details: 'Fix a form' }, 'id1');

test('a request moves through every step in order', () => {
  const paid = move(move(setPrice(base(), '150'), 'approved'), 'paid');
  assert.equal(paid.status, 'paid');
  assert.equal(paid.amount, 150);
});
test('steps cannot be skipped or repeated', () => {
  assert.throws(() => move(base(), 'paid'));
  assert.throws(() => setPrice(setPrice(base(), 10), 20));
});
test('bad input is refused', () => {
  assert.throws(() => createRequest({ name: 'A', email: 'nope', details: 'x' }, 'i'));
  assert.throws(() => setPrice(base(), -5));
  assert.throws(() => setPrice(base(), 'abc'));
});
