-- StudentQuest core tables.
-- Safe to run more than once. Reconciles tables that already exist in production
-- (created by earlier migrations) with what the billing code expects.

-- 1. Per-user app data.
create table if not exists public.studentquest_tab_snapshots (
  user_id uuid not null references auth.users (id) on delete cascade,
  snapshot_key text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, snapshot_key)
);

alter table public.studentquest_tab_snapshots enable row level security;

-- Replace the earlier write policies: students may write their own rows,
-- except "billing", which only the server writes.
drop policy if exists "studentquest_tab_snapshots_insert_own" on public.studentquest_tab_snapshots;
drop policy if exists "studentquest_tab_snapshots_update_own" on public.studentquest_tab_snapshots;
drop policy if exists "studentquest_tab_snapshots_delete_own" on public.studentquest_tab_snapshots;
drop policy if exists "studentquest_tab_snapshots_select_own" on public.studentquest_tab_snapshots;

drop policy if exists "snapshots_select_own" on public.studentquest_tab_snapshots;
create policy "snapshots_select_own" on public.studentquest_tab_snapshots
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "snapshots_insert_own" on public.studentquest_tab_snapshots;
create policy "snapshots_insert_own" on public.studentquest_tab_snapshots
  for insert to authenticated with check ((select auth.uid()) = user_id and snapshot_key <> 'billing');

drop policy if exists "snapshots_update_own" on public.studentquest_tab_snapshots;
create policy "snapshots_update_own" on public.studentquest_tab_snapshots
  for update to authenticated using ((select auth.uid()) = user_id and snapshot_key <> 'billing')
  with check ((select auth.uid()) = user_id and snapshot_key <> 'billing');

drop policy if exists "snapshots_delete_own" on public.studentquest_tab_snapshots;
create policy "snapshots_delete_own" on public.studentquest_tab_snapshots
  for delete to authenticated using ((select auth.uid()) = user_id and snapshot_key <> 'billing');

-- 2. Subscriptions: written only by the Stripe webhook (service role), one row per user.
create table if not exists public.subscriptions (
  user_id uuid primary key references auth.users (id) on delete cascade,
  stripe_customer_id text,
  stripe_subscription_id text unique,
  plan text,
  status text not null default 'incomplete',
  active boolean not null default false,
  cancel_at_period_end boolean not null default false,
  current_period_end timestamptz,
  member_since timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Bring the older production shape up to date.
alter table public.subscriptions add column if not exists active boolean not null default false;
alter table public.subscriptions add column if not exists member_since timestamptz;
alter table public.subscriptions alter column stripe_customer_id drop not null;
alter table public.subscriptions alter column stripe_subscription_id drop not null;
alter table public.subscriptions alter column plan drop not null;
alter table public.subscriptions alter column status set default 'incomplete';

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'subscriptions_plan_check' and conrelid = 'public.subscriptions'::regclass) then
    alter table public.subscriptions add constraint subscriptions_plan_check check (plan in ('daily', 'monthly', 'yearly'));
  end if;
  -- The webhook upserts on user_id, so it must be unique.
  if not exists (
    select 1 from pg_index i
    join pg_attribute a on a.attrelid = i.indrelid and a.attnum = any (i.indkey)
    where i.indrelid = 'public.subscriptions'::regclass and i.indisunique and i.indnatts = 1 and a.attname = 'user_id'
  ) then
    alter table public.subscriptions add constraint subscriptions_user_id_key unique (user_id);
  end if;
end $$;

alter table public.subscriptions enable row level security;

-- Students can only read their own subscription. Earlier write policies are removed,
-- so only the service role (the webhook) can change it.
drop policy if exists "subscriptions_insert_own" on public.subscriptions;
drop policy if exists "subscriptions_update_own" on public.subscriptions;
drop policy if exists "subscriptions_delete_own" on public.subscriptions;
drop policy if exists "subscriptions_select_own" on public.subscriptions;
create policy "subscriptions_select_own" on public.subscriptions
  for select to authenticated using ((select auth.uid()) = user_id);

-- 3. Launch waitlist: the 20%-off form on the welcome screen.
create table if not exists public.launch_waitlist (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 2 and 80),
  phone text not null check (phone ~ '^\+?[0-9]{7,15}$'),
  offer text not null default '20_percent_launch',
  created_at timestamptz not null default now(),
  unique (phone)
);

alter table public.launch_waitlist enable row level security;
-- No policies: the browser cannot read or write it; the server inserts with the service role.

-- 4. Keep updated_at fresh.
create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists snapshots_touch on public.studentquest_tab_snapshots;
create trigger snapshots_touch before update on public.studentquest_tab_snapshots
  for each row execute function public.touch_updated_at();

drop trigger if exists subscriptions_touch on public.subscriptions;
create trigger subscriptions_touch before update on public.subscriptions
  for each row execute function public.touch_updated_at();
