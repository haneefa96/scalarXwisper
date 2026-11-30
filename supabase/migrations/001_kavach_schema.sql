create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users (id) on delete cascade,
  preferred_language text not null default 'en-IN' check (preferred_language in ('en-IN', 'hi-IN', 'kn-IN')),
  trusted_contact_name text not null default '',
  trusted_contact_channel text not null default 'sms' check (trusted_contact_channel in ('sms', 'whatsapp')),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.saved_summaries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  session_id text not null,
  language text not null check (language in ('en-IN', 'hi-IN', 'kn-IN')),
  risk_level text not null check (risk_level in ('low', 'medium', 'high', 'unable_to_assess')),
  signal_types text[] not null default '{}',
  note text not null default '',
  created_at timestamptz not null default timezone('utc', now())
);

alter table public.user_preferences enable row level security;
alter table public.saved_summaries enable row level security;

create policy "Users manage own preferences"
  on public.user_preferences
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage own summaries"
  on public.saved_summaries
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
