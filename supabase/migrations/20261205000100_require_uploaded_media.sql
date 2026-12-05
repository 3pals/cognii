-- A memory or reaction row is only accepted if its file is already in storage.
-- Stops a half-finished send from leaving a memory whose photo can't be opened on the senior's phone.

drop policy "demo: family sends a memory" on public.memories;
create policy "demo: family sends a memory"
on public.memories for insert to anon, authenticated
with check (
  public.cognii_is_demo_id(sender_id)
  and public.cognii_is_demo_id(recipient_id)
  and sender_id <> recipient_id
  and status = 'not_seen'
  and split_part(photo_path, '/', 1) = sender_id
  and exists (select 1 from storage.objects o where o.bucket_id = 'memories' and o.name = photo_path)
);

drop policy "demo: save a reaction to a demo memory" on public.reactions;
create policy "demo: save a reaction to a demo memory"
on public.reactions for insert to anon, authenticated
with check (
  split_part(video_path, '/', 1) = memory_id::text
  and exists (
    select 1 from public.memories m
    where m.id = memory_id
      and public.cognii_is_demo_id(m.sender_id) and public.cognii_is_demo_id(m.recipient_id)
  )
  and exists (select 1 from storage.objects o where o.bucket_id = 'reactions' and o.name = video_path)
);
