import type { Memory } from './memory';

/** A row in public.reactions. */
export interface Reaction {
  id: string;
  memory_id: string;
  /** Path inside the private `reactions` bucket, e.g. "<memory_id>/9a1e….mov". */
  video_path: string;
  /** Length in whole seconds (1–600). */
  duration: number;
  created_at: string;
}

/** A reaction with a playable short-lived URL and the memory it answers. */
export interface ReactionWithVideo extends Reaction {
  video_url: string;
  memory: Pick<Memory, 'id' | 'sender_id' | 'sender_name' | 'recipient_id' | 'caption' | 'photo_path' | 'created_at'>;
}

/** getReactions() looks up by one memory, or by everything a family member sent. */
export type ReactionQuery = { memoryId: string } | { senderId: string };
