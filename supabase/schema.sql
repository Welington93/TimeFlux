-- Rode no Supabase: SQL Editor → New query → Run
create table if not exists public.agenda_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  rev integer not null default 1,
  updated_at timestamptz not null default now()
);
alter table public.agenda_state enable row level security;
create policy "ler o proprio" on public.agenda_state for select using (auth.uid() = user_id);
create policy "criar o proprio" on public.agenda_state for insert with check (auth.uid() = user_id);
create policy "atualizar o proprio" on public.agenda_state for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "apagar o proprio" on public.agenda_state for delete using (auth.uid() = user_id);
