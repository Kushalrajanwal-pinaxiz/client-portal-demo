import { redirect, notFound } from 'next/navigation';
import flow from '../../../../lib/flow';
import store from '../../../../lib/store';
import stripe from '../../../../lib/stripe';

export async function GET(request, { params }) {
  const { token } = await params;
  const req = await store.find(token);
  if (!req) notFound();
  const sessionId = new URL(request.url).searchParams.get('session_id');
  if (req.status === 'approved' && stripe.enabled() && await stripe.isPaid(sessionId, req)) {
    await store.save(flow.move(req, 'paid'));
  }
  redirect(`/r/${req.id}`);
}
