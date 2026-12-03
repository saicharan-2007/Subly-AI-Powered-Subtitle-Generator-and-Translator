create table if not exists public.subtitle_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  file_name text not null,
  language text not null,
  caption_count integer not null default 0,
  segments jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.subtitle_history enable row level security;

do $$ begin
  create policy "Users can read their own subtitle history"
  on public.subtitle_history for select to authenticated
  using (auth.uid() = user_id);
exception when duplicate_object then null;
end $$;

do $$ begin
  create policy "Users can insert their own subtitle history"
  on public.subtitle_history for insert to authenticated
  with check (auth.uid() = user_id);
exception when duplicate_object then null;
end $$;
