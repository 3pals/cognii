-- Cognii backend: memories, reactions, private media buckets, realtime.
-- Free Supabase plan. Run once (Supabase SQL editor, CLI `supabase db push`, or the Supabase connector).
--
-- DEMO-ONLY ACCESS (read this): there is no sign-in yet. Both phones use the public
-- publishable/anon key, so anyone who has that key can read and add Cognii demo data.
-- Row Level Security is ON and narrows that down: only the demo identities in
-- public.cognii_demo_ids() can be used, nothing can be deleted, only `status` can be
-- changed, and "reacted" can only be reached by saving a reaction. Media buckets are
-- private and are read through short-lived signed URLs. Replace this with Supabase Auth
-- (e.g. anonymous sign-ins + a family table) before any real family uses it.

-- ---------------------------------------------------------------------------
-- Demo identities (edit this list to add people for the demo)
-- ---------------------------------------------------------------------------
create or replace function public.cognii_demo_ids()
returns text[]
language sql immutable
set search_path = ''
as $$ select array['maya-001', 'dad-001']::text[] $$;

create or replace function public.cognii_is_demo_id(p_id text)
returns boolean
language sql immutable
set search_path = ''
as $$ select p_id = any (public.cognii_demo_ids()) $$;

-- Policies call these as the phone's role, so it must be allowed to run them.
grant execute on function public.cognii_demo_ids(), public.cognii_is_demo_id(text) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------
create table public.memories (
  id           uuid primary key default gen_random_uuid(),
  sender_id    text not null,
  sender_name  text not null check (char_length(sender_name) between 1 and 60),
  recipient_id text not null,
  photo_path   text not null check (char_length(photo_path) between 1 and 300),
  caption      text not null default '' check (char_length(caption) <= 200),
  status       text not null default 'not_seen'
               check (status in ('not_seen', 'watching', 'reacted')),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table public.reactions (
  id          uuid primary key default gen_random_uuid(),
  memory_id   uuid not null references public.memories (id) on delete cascade,
  video_path  text not null check (char_length(video_path) between 1 and 300),
  duration    integer not null check (duration between 1 and 600),
  created_at  timestamptz not null default now()
);

-- Senior's inbox: newest unseen memory for a recipient.
create index memories_recipient_status_created_idx on public.memories (recipient_id, status, created_at desc);
create index memories_sender_created_idx on public.memories (sender_id, created_at desc);
create index memories_status_idx on public.memories (status);
create index reactions_memory_created_idx on public.reactions (memory_id, created_at);

-- ---------------------------------------------------------------------------
-- Triggers
-- ---------------------------------------------------------------------------
-- Keep updated_at current and guard status changes:
--   * "reacted" is final
--   * "reacted" can only be set once a reaction row exists (saveReaction does this)
create or replace function public.cognii_memories_before_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  if old.status = 'reacted' and new.status <> 'reacted' then
    raise exception 'This memory already has a reaction; its status cannot go back.'
      using errcode = 'check_violation';
  end if;
  if new.status = 'reacted' and old.status <> 'reacted'
     and not exists (select 1 from public.reactions r where r.memory_id = new.id) then
    raise exception 'Save a reaction to mark a memory as reacted.'
      using errcode = 'check_violation';
  end if;
  return new;
end $$;

create trigger memories_before_update
before update on public.memories
for each row execute function public.cognii_memories_before_update();

-- Saving a reaction marks its memory "reacted" in the same transaction,
-- so the reaction row and the status change succeed or fail together.
create or replace function public.cognii_reactions_after_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.memories set status = 'reacted' where id = new.memory_id;
  return new;
end $$;

create trigger reactions_after_insert
after insert on public.reactions
for each row execute function public.cognii_reactions_after_insert();

revoke execute on function public.cognii_reactions_after_insert() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Privileges + Row Level Security (demo-only, see top of file)
-- ---------------------------------------------------------------------------
alter table public.memories  enable row level security;
alter table public.reactions enable row level security;

revoke all on public.memories, public.reactions from anon, authenticated;
grant select, insert on public.memories  to anon, authenticated;
grant update (status) on public.memories to anon, authenticated;  -- only status is editable
grant select, insert on public.reactions to anon, authenticated;  -- no update, no delete

create policy "demo: read demo memories"
on public.memories for select to anon, authenticated
using (public.cognii_is_demo_id(sender_id) and public.cognii_is_demo_id(recipient_id));

create policy "demo: family sends a memory"
on public.memories for insert to anon, authenticated
with check (
  public.cognii_is_demo_id(sender_id)
  and public.cognii_is_demo_id(recipient_id)
  and sender_id <> recipient_id
  and status = 'not_seen'
  and split_part(photo_path, '/', 1) = sender_id   -- photo must be in the sender's folder
);

create policy "demo: update status of demo memories"
on public.memories for update to anon, authenticated
using (public.cognii_is_demo_id(sender_id) and public.cognii_is_demo_id(recipient_id))
with check (public.cognii_is_demo_id(sender_id) and public.cognii_is_demo_id(recipient_id));

create policy "demo: read reactions to demo memories"
on public.reactions for select to anon, authenticated
using (exists (
  select 1 from public.memories m
  where m.id = memory_id
    and public.cognii_is_demo_id(m.sender_id) and public.cognii_is_demo_id(m.recipient_id)
));

create policy "demo: save a reaction to a demo memory"
on public.reactions for insert to anon, authenticated
with check (
  split_part(video_path, '/', 1) = memory_id::text   -- video must be in the memory's folder
  and exists (
    select 1 from public.memories m
    where m.id = memory_id
      and public.cognii_is_demo_id(m.sender_id) and public.cognii_is_demo_id(m.recipient_id)
  )
);

-- ---------------------------------------------------------------------------
-- Realtime: phones get memory inserts/updates (rows only, never media)
-- ---------------------------------------------------------------------------
alter publication supabase_realtime add table public.memories;

-- ---------------------------------------------------------------------------
-- Storage: two private buckets (free plan caps uploads at 50 MB per file)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('memories',  'memories',  false, 15728640,   -- 15 MB photos
   array['image/jpeg', 'image/png', 'image/heic', 'image/heif', 'image/webp']),
  ('reactions', 'reactions', false, 52428800,   -- 50 MB videos
   array['video/mp4', 'video/quicktime', 'video/webm'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Photos live at memories/<sender_id>/<uuid>.<ext>
create policy "demo: family uploads photos to own folder"
on storage.objects for insert to anon, authenticated
with check (
  bucket_id = 'memories'
  and public.cognii_is_demo_id((storage.foldername(name))[1])
);

-- Videos live at reactions/<memory_id>/<uuid>.<ext>, for an existing demo memory
create policy "demo: senior uploads reaction videos"
on storage.objects for insert to anon, authenticated
with check (
  bucket_id = 'reactions'
  and exists (
    select 1 from public.memories m
    where m.id::text = (storage.foldername(name))[1]
      and public.cognii_is_demo_id(m.sender_id) and public.cognii_is_demo_id(m.recipient_id)
  )
);

-- Reading is needed to create signed URLs. No update or delete policies: files can't be overwritten or removed by the app.
create policy "demo: read demo photos"
on storage.objects for select to anon, authenticated
using (bucket_id = 'memories' and public.cognii_is_demo_id((storage.foldername(name))[1]));

create policy "demo: read demo reaction videos"
on storage.objects for select to anon, authenticated
using (
  bucket_id = 'reactions'
  and exists (
    select 1 from public.memories m
    where m.id::text = (storage.foldername(name))[1]
      and public.cognii_is_demo_id(m.sender_id) and public.cognii_is_demo_id(m.recipient_id)
  )
);
