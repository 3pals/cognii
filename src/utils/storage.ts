// Small helpers for moving media between the phone and Supabase Storage.
import { supabase } from '../lib/supabase';

export type Bucket = 'memories' | 'reactions';

/** What the camera / image picker hands us: a local file URI, or bytes already in memory. */
export type MediaSource = string | ArrayBuffer | Uint8Array | Blob;

/** Signed URLs last an hour: long enough to watch, short enough not to leak for good. */
export const SIGNED_URL_SECONDS = 60 * 60;

/** Every backend failure comes out as this, with a message that can be shown to a family member. */
export class CogniiError extends Error {
  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    this.name = 'CogniiError';
  }
}

const MIME_BY_EXT: Record<string, string> = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', heic: 'image/heic', heif: 'image/heif', webp: 'image/webp',
  mp4: 'video/mp4', m4v: 'video/mp4', mov: 'video/quicktime', qt: 'video/quicktime', webm: 'video/webm',
};
const EXT_BY_MIME: Record<string, string> = {
  'image/jpeg': 'jpg', 'image/png': 'png', 'image/heic': 'heic', 'image/heif': 'heif', 'image/webp': 'webp',
  'video/mp4': 'mp4', 'video/quicktime': 'mov', 'video/webm': 'webm',
};

/** Content type from an explicit value, else the file extension in the URI, else the fallback. */
export function resolveContentType(source: MediaSource, explicit: string | undefined, fallback: string): string {
  if (explicit) return explicit.split(';')[0].trim().toLowerCase();
  if (typeof source === 'string') {
    const ext = source.split('?')[0].split('#')[0].split('.').pop()?.toLowerCase() ?? '';
    if (MIME_BY_EXT[ext]) return MIME_BY_EXT[ext];
  }
  if (typeof Blob !== 'undefined' && source instanceof Blob && source.type) return source.type;
  return fallback;
}

export function extensionFor(contentType: string): string {
  return EXT_BY_MIME[contentType] ?? 'bin';
}

/** Random id for file names. Hermes (React Native) may lack crypto.randomUUID, so fall back safely. */
export function uniqueId(): string {
  const c = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
  if (c?.randomUUID) return c.randomUUID();
  const rand = () => Math.floor(Math.random() * 0x100000000).toString(16).padStart(8, '0');
  return `${Date.now().toString(16)}-${rand()}-${rand()}`;
}

/** Read a local file (file://, ph://-exported, content://) or bytes into an ArrayBuffer for upload. */
export async function readMedia(source: MediaSource): Promise<ArrayBuffer> {
  try {
    if (typeof source === 'string') {
      const res = await fetch(source);
      if (!res.ok && res.status !== 0) throw new Error(`HTTP ${res.status}`);
      return await res.arrayBuffer();
    }
    if (source instanceof ArrayBuffer) return source;
    if (source instanceof Uint8Array) {
      return source.buffer.slice(source.byteOffset, source.byteOffset + source.byteLength) as ArrayBuffer;
    }
    return await source.arrayBuffer();
  } catch (e) {
    throw new CogniiError('Could not read the file on this phone. Try taking it again.', e);
  }
}

/** Upload bytes to a private bucket at a new path. Never overwrites an existing file. */
export async function uploadToBucket(
  bucket: Bucket,
  path: string,
  bytes: ArrayBuffer,
  contentType: string,
): Promise<string> {
  if (!bytes.byteLength) throw new CogniiError('The file is empty. Try taking it again.');
  const { data, error } = await supabase.storage.from(bucket).upload(path, bytes, { contentType, upsert: false });
  if (error) {
    const msg = String(error.message || '');
    if (/exceeded the maximum allowed size|payload too large|413/i.test(msg)) {
      throw new CogniiError(
        bucket === 'reactions' ? 'The video is too long to send (50 MB limit).' : 'The photo is too large to send (15 MB limit).',
        error,
      );
    }
    if (/mime type|invalid_mime_type|not supported/i.test(msg)) {
      throw new CogniiError(`This kind of file (${contentType}) can't be sent.`, error);
    }
    if (/row-level security|unauthorized|403/i.test(msg)) {
      throw new CogniiError('This phone is not allowed to upload here. Check the demo IDs.', error);
    }
    throw new CogniiError('Upload failed. Check the connection and try again.', error);
  }
  return data.path;
}

/** A short-lived URL for a private file, ready for <Image source={{ uri }}> or a video player. */
export async function signedUrl(bucket: Bucket, path: string): Promise<string> {
  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, SIGNED_URL_SECONDS);
  if (error || !data?.signedUrl) throw new CogniiError('Could not open the file. Try again.', error);
  return data.signedUrl;
}

/** Signed URLs for many files in one request, in the same order as `paths`. */
export async function signedUrls(bucket: Bucket, paths: string[]): Promise<string[]> {
  if (!paths.length) return [];
  const { data, error } = await supabase.storage.from(bucket).createSignedUrls(paths, SIGNED_URL_SECONDS);
  if (error || !data) throw new CogniiError('Could not open the videos. Try again.', error);
  const byPath = new Map(data.map((d) => [d.path, d.signedUrl]));
  return paths.map((p) => {
    const u = byPath.get(p);
    if (!u) throw new CogniiError('Could not open one of the videos. Try again.');
    return u;
  });
}
