create table if not exists public.portfolio_content (
  id text primary key check (id = 'main'),
  content jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.portfolio_content enable row level security;

revoke all on table public.portfolio_content from public;
grant select on table public.portfolio_content to anon, authenticated;
grant insert, update on table public.portfolio_content to authenticated;

drop policy if exists "Public can read portfolio content" on public.portfolio_content;
create policy "Public can read portfolio content"
  on public.portfolio_content
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Configured admin can insert portfolio content" on public.portfolio_content;
create policy "Configured admin can insert portfolio content"
  on public.portfolio_content
  for insert
  to authenticated
  with check (auth.uid() = '00000000-0000-0000-0000-000000000000'::uuid);

drop policy if exists "Configured admin can update portfolio content" on public.portfolio_content;
create policy "Configured admin can update portfolio content"
  on public.portfolio_content
  for update
  to authenticated
  using (auth.uid() = '00000000-0000-0000-0000-000000000000'::uuid)
  with check (auth.uid() = '00000000-0000-0000-0000-000000000000'::uuid);
