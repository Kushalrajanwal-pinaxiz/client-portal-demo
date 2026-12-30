// Moves a copied secret key from the clipboard into .env.local without printing it.
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const value = execSync('pbpaste').toString().trim();
const name = /^sb_secret_[\w-]+$/.test(value) ? 'SUPABASE_SECRET_KEY'
  : /^(sk|rk)_test_\w+$/.test(value) ? 'STRIPE_SECRET_KEY' : null;
if (!name) {
  console.error('Nothing saved: the clipboard does not hold a Supabase secret key or a Stripe test key.');
  process.exit(1);
}
const file = path.join(__dirname, '.env.local');
const lines = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').split('\n').filter(l => l && !l.startsWith(`${name}=`));
fs.writeFileSync(file, [...lines, `${name}=${value}`].join('\n') + '\n', { mode: 0o600 });
execSync('pbcopy', { input: '' });
console.log(`Saved ${name}. Clipboard cleared.`);
