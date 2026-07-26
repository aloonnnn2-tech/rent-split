create table if not exists public.splits (
  id text primary key,
  edit_token text not null,
  total_rent numeric not null check (total_rent > 0),
  currency text not null default '$',
  size_mode text not null default 'rough' check (size_mode in ('rough', 'sqft')),
  rooms jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- RLS is enabled with zero policies attached, which blocks all access via
-- the anon/public key by default. Every read/write in this app goes through
-- the service-role key on the server (see src/lib/supabase/admin.ts), which
-- bypasses RLS entirely -- the edit_token in the creator's URL is the only
-- "permission" check, enforced in the API route handlers.
alter table public.splits enable row level security;
