create table requests (
  id uuid primary key,
  name text not null,
  email text not null,
  details text not null,
  status text not null check (status in ('requested','priced','approved','paid')),
  amount numeric(10,2),
  created_at timestamptz default now()
);
-- No public policies: only the server reads and writes, with the secret key.
alter table requests enable row level security;
