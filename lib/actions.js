'use server';
import { randomUUID } from 'crypto';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import flow from './flow';
import store from './store';
import stripe from './stripe';

export async function submitRequest(form) {
  const req = flow.createRequest(Object.fromEntries(form), randomUUID());
  await store.save(req);
  redirect(`/r/${req.id}`);
}

async function change(id, fn) {
  const req = await store.find(id);
  if (!req) throw new Error('Request not found.');
  await store.save(fn(req));
  revalidatePath(`/r/${id}`);
  revalidatePath('/admin');
}

export async function price(id, form) { await change(id, r => flow.setPrice(r, form.get('amount'))); }
export async function approve(id) { await change(id, r => flow.move(r, 'approved')); }
export async function payDemo(id) {
  if (stripe.enabled()) throw new Error('Use Stripe checkout.');
  await change(id, r => flow.move(r, 'paid'));
}
export async function payStripe(id) {
  const req = await store.find(id);
  if (!req) throw new Error('Request not found.');
  redirect(await stripe.checkoutUrl(req));
}
