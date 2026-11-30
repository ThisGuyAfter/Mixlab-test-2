-- MixLab V4.9 cloud sync table
-- Run this in Supabase SQL Editor. Row Level Security ensures users can only access their own records.
create table if not exists public.mixlab_user_data (
  user_id uuid not null references auth.users(id) on delete cascade,
  data_key text not null,
  data_value text not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, data_key)
);

alter table public.mixlab_user_data enable row level security;

drop policy if exists "Users can read their own MixLab data" on public.mixlab_user_data;
create policy "Users can read their own MixLab data"
  on public.mixlab_user_data for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own MixLab data" on public.mixlab_user_data;
create policy "Users can insert their own MixLab data"
  on public.mixlab_user_data for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own MixLab data" on public.mixlab_user_data;
create policy "Users can update their own MixLab data"
  on public.mixlab_user_data for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own MixLab data" on public.mixlab_user_data;
create policy "Users can delete their own MixLab data"
  on public.mixlab_user_data for delete
  using (auth.uid() = user_id);
