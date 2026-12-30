// Supabase when both settings are in .env.local, otherwise a local JSON file.
const fs = require('fs');
const path = require('path');
const file = path.join(process.cwd(), 'data.json');
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const useSupabase = () => Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SECRET_KEY);

async function supabase(query, options = {}) {
  const key = process.env.SUPABASE_SECRET_KEY;
  const res = await fetch(`${process.env.SUPABASE_URL}/rest/v1/requests${query}`, {
    ...options,
    cache: 'no-store',
    headers: {
      apikey: key,
      // Older service_role keys are JWTs and also need this header.
      ...(key.startsWith('eyJ') && { Authorization: `Bearer ${key}` }),
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
  if (!res.ok) throw new Error(`Supabase request failed (${res.status}).`);
  const body = await res.text();
  return body ? JSON.parse(body) : [];
}

const local = () => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : []);

async function all() {
  return useSupabase() ? supabase('?select=*&order=created_at.asc') : local();
}
async function find(id) {
  if (!useSupabase()) return local().find(r => r.id === id);
  if (!UUID.test(id)) return undefined;
  return (await supabase(`?select=*&id=eq.${id}`))[0];
}
async function save(req) {
  if (useSupabase()) {
    const { created_at, ...row } = req;
    await supabase('', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates' }, body: JSON.stringify(row) });
    return;
  }
  const rows = local().filter(r => r.id !== req.id);
  fs.writeFileSync(file, JSON.stringify([...rows, req], null, 2));
}
module.exports = { all, find, save };
