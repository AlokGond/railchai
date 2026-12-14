-- RailChai order book
-- Run this once in the Supabase SQL editor, or through the Management API.
-- The app talks to this table with the public anon key, so RLS is deliberately
-- permissive for the public demo. Add staff auth before using it for real money.

create table if not exists public.orders (
  id text primary key,
  pnr text not null,
  journey jsonb not null,
  mode text not null check (mode in ('train', 'station')),
  station_id text,
  station_name text,
  station_full text,
  station_time text,
  platform text,
  vendor_id text not null,
  vendor_name text not null,
  partner_id text,
  partner_name text,
  items jsonb not null default '[]'::jsonb,
  total integer not null default 0,
  note text not null default '',
  payment text not null check (payment in ('upi', 'cash')),
  status text not null check (
    status in ('placed', 'accepted', 'preparing', 'ready', 'picked_up', 'delivered', 'cancelled')
  ),
  created_at bigint not null,
  updated_at bigint not null,
  otp text not null,
  timeline jsonb not null default '[]'::jsonb
);

create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists orders_status_idx on public.orders (status);
create index if not exists orders_vendor_idx on public.orders (vendor_id);

alter table public.orders enable row level security;

drop policy if exists "railchai demo read" on public.orders;
drop policy if exists "railchai demo insert" on public.orders;
drop policy if exists "railchai demo update" on public.orders;
drop policy if exists "railchai demo delete" on public.orders;

create policy "railchai demo read"
  on public.orders for select
  to anon, authenticated
  using (true);

create policy "railchai demo insert"
  on public.orders for insert
  to anon, authenticated
  with check (true);

create policy "railchai demo update"
  on public.orders for update
  to anon, authenticated
  using (true)
  with check (true);

create policy "railchai demo delete"
  on public.orders for delete
  to anon, authenticated
  using (true);

-- Broadcast every insert/update/delete to connected ops boards.
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'orders'
  ) then
    alter publication supabase_realtime add table public.orders;
  end if;
end $$;
