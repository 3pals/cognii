-- Cognii web app (Vercel) storage. Applied to the Supabase project as two migrations.
create table if not exists public.web_families (
  code text primary key,
  data jsonb not null,
  rev integer not null default 1,
  parent_seen timestamptz,
  updated_at timestamptz not null default now()
);
-- No policies on purpose: only the cognii-web edge function (service role) reads or writes it.
alter table public.web_families enable row level security;
grant select, insert, update, delete on public.web_families to service_role;
-- Photos, videos and reaction clips. Private: uploads need a one-time signed link, views get a 1-hour signed link.
-- Photos and videos only, 50 MB each (the free plan's limit).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('web-media', 'web-media', false, 52428800, array['image/*', 'video/*']) on conflict (id) do nothing;
