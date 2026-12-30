import { notFound } from 'next/navigation';
import { approve, payDemo, payStripe } from '../../../lib/actions';
import flow from '../../../lib/flow';
import store from '../../../lib/store';
import stripe from '../../../lib/stripe';
export const dynamic = 'force-dynamic';

export default async function Request({ params }) {
  const { token } = await params;
  const req = await store.find(token);
  if (!req) notFound();
  return (
    <>
      <h1>Your estimate</h1>
      <ol className="steps">{flow.STEPS.map(s => <li key={s} className={s === req.status ? 'on' : ''}>{s}</li>)}</ol>
      <div className="card">
        <p>{req.details}</p>
        {req.amount !== null && <h2>${req.amount.toFixed(2)}</h2>}
        {req.status === 'requested' && <p className="muted">We are pricing your job. Check this page again soon.</p>}
        {req.status === 'priced' && <form action={approve.bind(null, req.id)}><button>Approve estimate</button></form>}
        {req.status === 'approved' && (stripe.enabled()
          ? <form action={payStripe.bind(null, req.id)}><button>Pay with Stripe (test mode, no real charge)</button></form>
          : <form action={payDemo.bind(null, req.id)}><button>Pay (demo, no real charge)</button></form>)}
        {req.status === 'paid' && <p>Payment recorded. Thank you.</p>}
      </div>
    </>
  );
}
