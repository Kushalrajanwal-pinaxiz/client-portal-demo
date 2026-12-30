# Client portal (demo)

**[Watch the demo video](https://youtu.be/RYjKJ_AUWow)**

A demo with test data. A client asks for an estimate, the owner prices it, the client approves and pays.
Next.js, with optional Supabase storage and Stripe test-mode checkout. Without keys it uses local stand-ins.

    npm install
    npm run dev          # client page http://127.0.0.1:3100, owner page /admin
    npm test

To use Supabase, run `supabase.sql` and set `SUPABASE_URL` and `SUPABASE_SECRET_KEY` in `.env.local`.
To use Stripe, set `STRIPE_SECRET_KEY` to a test key. Live keys are refused.

`/admin` has no sign-in. Run it locally only; it is not ready for real use.
