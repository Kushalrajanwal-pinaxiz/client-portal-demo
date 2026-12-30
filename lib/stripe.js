// Stripe Checkout in test mode only. Without a key the portal shows its simulated button.
const APP_URL = () => process.env.APP_URL || 'http://127.0.0.1:3100';

function key() {
  const k = process.env.STRIPE_SECRET_KEY;
  if (k && !/^(sk|rk)_test_/.test(k)) throw new Error('This demo accepts Stripe test keys only.');
  return k;
}
const enabled = () => Boolean(key());

async function call(route, body) {
  const res = await fetch(`https://api.stripe.com/v1/${route}`, {
    method: body ? 'POST' : 'GET',
    cache: 'no-store',
    headers: { Authorization: `Bearer ${key()}` },
    ...(body && { body: new URLSearchParams(body) }),
  });
  if (!res.ok) throw new Error(`Stripe request failed (${res.status}).`);
  return res.json();
}

async function checkoutUrl(req) {
  if (req.status !== 'approved') throw new Error('Only an approved estimate can be paid.');
  const page = `${APP_URL()}/r/${req.id}`;
  const session = await call('checkout/sessions', {
    mode: 'payment',
    'allowed_payment_method_types[0]': 'card',
    'wallet_options[link][display]': 'never',
    // Keep the price in US dollars whatever country the viewer is in.
    'adaptive_pricing[enabled]': 'false',
    success_url: `${page}/paid?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: page,
    'line_items[0][quantity]': '1',
    'line_items[0][price_data][currency]': 'usd',
    'line_items[0][price_data][unit_amount]': String(Math.round(req.amount * 100)),
    'line_items[0][price_data][product_data][name]': 'Demo estimate (test data)',
    'metadata[request_id]': req.id,
  });
  return session.url;
}

// The browser's return is not proof of payment, so ask Stripe.
async function isPaid(sessionId, req) {
  if (!/^cs_test_\w+$/.test(sessionId || '')) return false;
  const s = await call(`checkout/sessions/${sessionId}`);
  return s.payment_status === 'paid' && s.metadata?.request_id === req.id && s.amount_total === Math.round(req.amount * 100);
}

module.exports = { enabled, checkoutUrl, isPaid };
