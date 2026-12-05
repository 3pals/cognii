// Cognii backend service: everything the two phones need, straight to Supabase (no server).
//
// Family phone:  uploadMemory → sendMemory → subscribeToMemoryUpdates → getReactions
// Senior phone:  getPendingMemory (on open) + subscribeToMemories → updateMemoryStatus('watching')
//                → uploadReaction → saveReaction
//
// Every function throws CogniiError (with a message safe to show) when something fails.
import type { RealtimePostgresChangesPayload } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { MEMORY_STATUSES, type Memory, type MemoryStatus, type MemoryWithPhoto, type SendMemoryInput } from '../types/memory';
import type { Reaction, ReactionQuery, ReactionWithVideo } from '../types/reaction';
import {
  CogniiError, type MediaSource, extensionFor, readMedia, resolveContentType, signedUrl, signedUrls, uniqueId, uploadToBucket,
} from '../utils/storage';

export { CogniiError } from '../utils/storage';
export type { MediaSource } from '../utils/storage';

const MEMORY_COLUMNS = 'id, sender_id, sender_name, recipient_id, photo_path, caption, status, created_at, updated_at';
const REACTION_COLUMNS = 'id, memory_id, video_path, duration, created_at';

function fail(message: string, error: unknown): never {
  throw new CogniiError(message, error);
}

// ---------------------------------------------------------------------------
// A. uploadMemory: photo → private `memories` bucket, returns its storage path
// ---------------------------------------------------------------------------
export async function uploadMemory(
  photo: MediaSource,
  senderId: string,
  options: { contentType?: string } = {},
): Promise<string> {
  if (!senderId) throw new CogniiError('Missing sender ID.');
  const contentType = resolveContentType(photo, options.contentType, 'image/jpeg');
  if (!contentType.startsWith('image/')) throw new CogniiError('Only photos can be sent as a memory.');
  const bytes = await readMedia(photo);
  const path = `${senderId}/${uniqueId()}.${extensionFor(contentType)}`;
  return uploadToBucket('memories', path, bytes, contentType);
}

// ---------------------------------------------------------------------------
// B. sendMemory: create the memory row (status not_seen). Realtime tells the senior.
// ---------------------------------------------------------------------------
export async function sendMemory(input: SendMemoryInput): Promise<Memory> {
  const { data, error } = await supabase
    .from('memories')
    .insert({
      sender_id: input.senderId,
      sender_name: input.senderName.trim(),
      recipient_id: input.recipientId,
      photo_path: input.photoPath,
      caption: (input.caption ?? '').trim(),
      status: 'not_seen',
    })
    .select(MEMORY_COLUMNS)
    .single();
  if (error) {
    if (error.code === '42501') fail('This phone is not allowed to send this memory. Check the demo IDs.', error);
    fail('The memory did not send. Check the connection and try again.', error);
  }
  return data as Memory;
}

/** Adds a short-lived photo URL to a memory (use it on a memory that arrived by realtime). */
export async function withPhotoUrl(memory: Memory): Promise<MemoryWithPhoto> {
  return { ...memory, photo_url: await signedUrl('memories', memory.photo_path) };
}

// ---------------------------------------------------------------------------
// C. getPendingMemory: newest memory the senior hasn't reacted to yet, or null.
//    Includes "watching" so a memory isn't lost if the app closed mid-watch.
// ---------------------------------------------------------------------------
export async function getPendingMemory(recipientId: string): Promise<MemoryWithPhoto | null> {
  const { data, error } = await supabase
    .from('memories')
    .select(MEMORY_COLUMNS)
    .eq('recipient_id', recipientId)
    .in('status', ['not_seen', 'watching'])
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) fail('Could not check for new memories. Check the connection.', error);
  return data ? withPhotoUrl(data as Memory) : null;
}

// ---------------------------------------------------------------------------
// D. subscribeToMemories: senior's phone hears new memories live. Returns unsubscribe.
// ---------------------------------------------------------------------------
export interface SubscribeOptions {
  /** Called each time the live connection is (re)established. Re-fetch here (e.g. getPendingMemory) to catch anything missed while offline. */
  onSubscribed?: () => void;
  /** Called when the live connection drops or errors; it retries on its own. */
  onError?: (error: Error) => void;
}

export function subscribeToMemories(
  recipientId: string,
  onNewMemory: (memory: Memory) => void,
  options: SubscribeOptions = {},
): () => void {
  const channel = supabase
    .channel(`memories:to:${recipientId}:${uniqueId()}`)
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'memories', filter: `recipient_id=eq.${recipientId}` },
      (payload: RealtimePostgresChangesPayload<Memory>) => onNewMemory(payload.new as Memory),
    )
    .on('system', {}, (msg: SystemMessage) => handleSystem(msg, options))
    .subscribe((status, err) => handleStatus(status, err, options));
  return () => { void supabase.removeChannel(channel); };
}

/** Family's phone hears status changes on memories it sent ("watching", "reacted"). Returns unsubscribe. */
export function subscribeToMemoryUpdates(
  senderId: string,
  onUpdate: (memory: Memory) => void,
  options: SubscribeOptions = {},
): () => void {
  const channel = supabase
    .channel(`memories:from:${senderId}:${uniqueId()}`)
    .on(
      'postgres_changes',
      { event: 'UPDATE', schema: 'public', table: 'memories', filter: `sender_id=eq.${senderId}` },
      (payload: RealtimePostgresChangesPayload<Memory>) => onUpdate(payload.new as Memory),
    )
    .on('system', {}, (msg: SystemMessage) => handleSystem(msg, options))
    .subscribe((status, err) => handleStatus(status, err, options));
  return () => { void supabase.removeChannel(channel); };
}

type SystemMessage = { extension?: string; status?: string; message?: string };

// The channel says SUBSCRIBED about a second before the database feed is listening.
// Only the server's "Subscribed to PostgreSQL" message (sent again after every reconnect) means
// new rows will arrive, so that is when onSubscribed fires.
function handleSystem(msg: SystemMessage, options: SubscribeOptions) {
  if (msg?.extension !== 'postgres_changes') return;
  if (msg.status === 'ok') options.onSubscribed?.();
  else options.onError?.(new CogniiError(`Live updates failed: ${msg.message ?? 'unknown error'}`));
}

function handleStatus(status: string, err: Error | undefined, options: SubscribeOptions) {
  if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
    options.onError?.(err ?? new CogniiError(`Live updates ${status === 'TIMED_OUT' ? 'timed out' : 'failed'}; retrying.`));
  }
}

// ---------------------------------------------------------------------------
// E. updateMemoryStatus: "not_seen" | "watching". ("reacted" is set by saveReaction.)
// ---------------------------------------------------------------------------
export async function updateMemoryStatus(memoryId: string, status: MemoryStatus): Promise<Memory> {
  if (!MEMORY_STATUSES.includes(status)) throw new CogniiError(`Unknown status "${status}".`);
  const { data, error } = await supabase
    .from('memories')
    .update({ status })
    .eq('id', memoryId)
    .select(MEMORY_COLUMNS)
    .maybeSingle();
  if (error) {
    if (error.code === '23514') fail(error.message, error); // guarded transition, message is readable
    fail('Could not update the memory. Check the connection.', error);
  }
  if (!data) throw new CogniiError('That memory no longer exists.');
  return data as Memory;
}

// ---------------------------------------------------------------------------
// F. uploadReaction: senior's video → private `reactions` bucket, returns its path
// ---------------------------------------------------------------------------
export async function uploadReaction(
  video: MediaSource,
  memoryId: string,
  options: { contentType?: string } = {},
): Promise<string> {
  if (!memoryId) throw new CogniiError('Missing memory ID.');
  // iPhone camera recordings are usually .mov (video/quicktime); Android is .mp4.
  const contentType = resolveContentType(video, options.contentType, 'video/mp4');
  if (!contentType.startsWith('video/')) throw new CogniiError('A reaction must be a video.');
  const bytes = await readMedia(video);
  const path = `${memoryId}/${uniqueId()}.${extensionFor(contentType)}`;
  return uploadToBucket('reactions', path, bytes, contentType);
}

// ---------------------------------------------------------------------------
// G. saveReaction: one insert. A database trigger marks the memory "reacted" in the
//    same transaction, so both happen or neither does.
// ---------------------------------------------------------------------------
export async function saveReaction(memoryId: string, videoPath: string, durationSeconds: number): Promise<Reaction> {
  const duration = Math.min(600, Math.max(1, Math.round(Number(durationSeconds) || 0)));
  const { data, error } = await supabase
    .from('reactions')
    .insert({ memory_id: memoryId, video_path: videoPath, duration })
    .select(REACTION_COLUMNS)
    .single();
  if (error) {
    if (error.code === '23503') fail('That memory no longer exists.', error);
    if (error.code === '42501') fail('This phone is not allowed to save this reaction.', error);
    // The video is already uploaded; retrying saveReaction with the same path is safe.
    fail('The reaction was recorded but not saved. Tap to try again.', error);
  }
  return data as Reaction;
}

// ---------------------------------------------------------------------------
// H. getReactions: reactions for one memory, or for everything a family member sent,
//    oldest first, each with a playable signed video URL.
// ---------------------------------------------------------------------------
export async function getReactions(query: ReactionQuery): Promise<ReactionWithVideo[]> {
  let q = supabase
    .from('reactions')
    .select(`${REACTION_COLUMNS}, memory:memories!inner(id, sender_id, sender_name, recipient_id, caption, photo_path, created_at)`)
    .order('created_at', { ascending: true });
  q = 'memoryId' in query ? q.eq('memory_id', query.memoryId) : q.eq('memory.sender_id', query.senderId);
  const { data, error } = await q;
  if (error) fail('Could not load reactions. Check the connection.', error);
  const rows = (data ?? []) as unknown as Omit<ReactionWithVideo, 'video_url'>[];
  const urls = await signedUrls('reactions', rows.map((r) => r.video_path));
  return rows.map((r, i) => ({ ...r, video_url: urls[i] }));
}
