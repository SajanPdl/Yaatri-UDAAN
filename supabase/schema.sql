-- Run once in the Supabase SQL editor.
create table if not exists listings (
  id text primary key,
  status text not null check (status in ('demo','pending','verified','rejected')),
  host_hash text,
  data jsonb not null,
  created_at timestamptz not null default now()
);
create table if not exists requests (
  id text primary key,
  listing_id text not null references listings(id) on delete cascade,
  host_hash text not null,
  data jsonb not null,
  created_at timestamptz not null default now()
);
create index if not exists requests_host on requests(host_hash);
create index if not exists listings_host on listings(host_hash);

-- No policies on purpose: only the server (service role key) can read or write.
alter table listings enable row level security;
alter table requests enable row level security;
