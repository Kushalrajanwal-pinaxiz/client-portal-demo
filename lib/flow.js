// Estimate -> price -> approve -> pay. Pure rules, no storage.
const STEPS = ['requested', 'priced', 'approved', 'paid'];

function createRequest({ name, email, details }, id) {
  const clean = { name: String(name || '').trim(), email: String(email || '').trim(), details: String(details || '').trim() };
  if (!clean.name || !clean.details) throw new Error('Name and job details are required.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email)) throw new Error('Enter a valid email address.');
  return { id, ...clean, status: 'requested', amount: null };
}

function move(req, to) {
  if (STEPS.indexOf(to) !== STEPS.indexOf(req.status) + 1) throw new Error(`Cannot go from ${req.status} to ${to}.`);
  return { ...req, status: to };
}

function setPrice(req, value) {
  const amount = Math.round(Number(value) * 100) / 100;
  if (!(amount > 0 && amount <= 100000)) throw new Error('Price must be between 0 and 100,000.');
  return { ...move(req, 'priced'), amount };
}

module.exports = { STEPS, createRequest, setPrice, move };
