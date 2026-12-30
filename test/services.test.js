const test = require('node:test');
const assert = require('node:assert');
const store = require('../lib/store');
const stripe = require('../lib/stripe');
const req = { id: '11111111-1111-4111-8111-111111111111', status: 'approved', amount: 150.5 };
const reply = body => ({ ok: true, json: async () => body, text: async () => JSON.stringify(body) });

test('a live Stripe key is refused', () => {
  process.env.STRIPE_SECRET_KEY = 'sk_live_x';
  assert.throws(() => stripe.enabled(), /test keys only/);
});
test('payment counts only when Stripe confirms this request and amount', async () => {
  process.env.STRIPE_SECRET_KEY = 'sk_test_x';
  const good = { payment_status: 'paid', metadata: { request_id: req.id }, amount_total: 15050 };
  for (const [body, expected] of [[good, true], [{ ...good, payment_status: 'unpaid' }, false], [{ ...good, amount_total: 1 }, false], [{ ...good, metadata: { request_id: 'other' } }, false]]) {
    global.fetch = async () => reply(body);
    assert.equal(await stripe.isPaid('cs_test_abc', req), expected);
  }
  assert.equal(await stripe.isPaid('../x', req), false);
});
test('Supabase is used when configured, and a bad id is not sent', async () => {
  process.env.SUPABASE_URL = 'https://example.supabase.co';
  process.env.SUPABASE_SECRET_KEY = 'sb_secret_x';
  const calls = [];
  global.fetch = async (url, options) => { calls.push([url, options]); return reply([req]); };
  assert.equal(await store.find('not-a-uuid'), undefined);
  assert.equal((await store.find(req.id)).id, req.id);
  assert.equal(calls.length, 1);
  assert.equal(calls[0][1].headers.Authorization, undefined);
});
