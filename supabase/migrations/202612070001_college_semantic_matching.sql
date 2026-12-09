-- New model-versioned storage. Do not overwrite the existing 16-value feature vectors.
create extension if not exists vector with schema extensions;
set search_path = public, extensions;
create table if not exists public.college_semantic_profiles (
  college_id text primary key,
  model text not null check (model = 'text-embedding-3-small'),
  description text not null,
  source_url text not null,
  reviewed_at timestamptz not null,
  embedding vector(256) not null,
  updated_at timestamptz not null default now()
);
alter table public.college_semantic_profiles enable row level security;
drop policy if exists semantic_profiles_read on public.college_semantic_profiles;
create policy semantic_profiles_read on public.college_semantic_profiles for select to authenticated using (true);
-- Only service-role ingestion can write college profiles.
create or replace function public.match_college_preferences(query_embedding vector(256), candidate_ids text[])
returns table (college_id text, similarity double precision)
language sql stable security invoker set search_path = public, extensions as $$
  select p.college_id, greatest(0, least(1, 1 - (p.embedding <=> query_embedding)))
  from public.college_semantic_profiles p
  where p.college_id = any(candidate_ids) and p.model = 'text-embedding-3-small';
$$;
revoke all on function public.match_college_preferences(vector, text[]) from public;
grant execute on function public.match_college_preferences(vector, text[]) to authenticated;
-- Server-validated users get a bounded external API budget. No browser writes.
create table if not exists public.semantic_request_budget (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null, requests integer not null default 0,
  primary key(user_id, day)
);
alter table public.semantic_request_budget enable row level security;
create or replace function public.consume_semantic_budget() returns boolean
language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
  if auth.uid() is null then return false; end if;
  insert into public.semantic_request_budget(user_id, day, requests) values(auth.uid(), current_date, 1)
  on conflict (user_id, day) do update set requests = public.semantic_request_budget.requests + 1
  where public.semantic_request_budget.requests < 20 returning requests into n;
  return n is not null;
end;
$$;
revoke all on function public.consume_semantic_budget() from public;
grant execute on function public.consume_semantic_budget() to authenticated;
