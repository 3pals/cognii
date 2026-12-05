export const MEMORY_STATUSES = ['not_seen', 'watching', 'reacted'] as const;
export type MemoryStatus = (typeof MEMORY_STATUSES)[number];

/** A row in public.memories. */
export interface Memory {
  id: string;
  sender_id: string;
  sender_name: string;
  recipient_id: string;
  /** Path inside the private `memories` bucket, e.g. "maya-001/3f2c….jpg". */
  photo_path: string;
  caption: string;
  status: MemoryStatus;
  created_at: string;
  updated_at: string;
}

/** A memory plus a short-lived URL the phone can show directly. */
export interface MemoryWithPhoto extends Memory {
  photo_url: string;
}

export interface SendMemoryInput {
  senderId: string;
  senderName: string;
  recipientId: string;
  photoPath: string;
  caption?: string;
}
