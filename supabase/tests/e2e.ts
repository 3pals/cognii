// End-to-end check of the Supabase backend against the real project: the handoff's
// acceptance tests 1–7, plus the safety rules. Run: npm run test:supabase  (needs .env)
// It leaves its test rows and files behind (the app can't delete; that's by design).
import {
  getPendingMemory, getReactions, saveReaction, sendMemory, subscribeToMemories, subscribeToMemoryUpdates,
  updateMemoryStatus, uploadMemory, uploadReaction, withPhotoUrl,
} from '../../src/services/cogniiService';
import { supabase } from '../../src/lib/supabase';
import type { Memory } from '../../src/types/memory';

const FAMILY = 'maya-001';
const SENIOR = 'dad-001';

// 1×1 PNG and a few bytes standing in for a camera clip.
const PHOTO = Uint8Array.from(Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64'));
const VIDEO = Uint8Array.from(Buffer.from('cognii-e2e-reaction-' + Date.now()));

let passed = 0;
async function step(name: string, fn: () => Promise<void>) {
  const t = Date.now();
  try { await fn(); passed++; console.log(`  ✓ ${name} (${Date.now() - t} ms)`); }
  catch (e) { console.error(`  ✗ ${name}\n    ${(e as Error).message}`, (e as { cause?: unknown }).cause ?? ''); throw e; }
}
function assert(cond: unknown, msg: string): asserts cond { if (!cond) throw new Error(msg); }
function waitFor<T>(label: string, ms: number, start: (resolve: (v: T) => void) => () => void): Promise<T> {
  return new Promise((resolve, reject) => {
    let stop = () => {};
    const timer = setTimeout(() => { stop(); reject(new Error(`Timed out waiting for ${label}`)); }, ms);
    stop = start((v) => { clearTimeout(timer); stop(); resolve(v); });
  });
}
const sameBytes = async (url: string, expected: Uint8Array) => {
  const res = await fetch(url); assert(res.ok, `signed URL returned HTTP ${res.status}`);
  const got = new Uint8Array(await res.arrayBuffer());
  assert(got.length === expected.length && got.every((b, i) => b === expected[i]), 'downloaded bytes differ from upload');
};

async function main() {
  console.log('Cognii Supabase end-to-end\n');
  let photoPath = '', videoPath = '';
  let memory!: Memory;

  // Senior's phone is open and listening before the family sends.
  let unsubscribeSenior = () => {};
  const subscribed = waitFor<void>('senior subscription', 15000, (done) => {
    const unsub = subscribeToMemories(SENIOR, (m) => arrivals.push(m), { onSubscribed: () => done() });
    unsubscribeSenior = unsub; return () => {};
  });
  const arrivals: Memory[] = [];
  await subscribed;

  let unsubscribeFamily = () => {};
  const updates: Memory[] = [];
  await waitFor<void>('family subscription', 15000, (done) => {
    unsubscribeFamily = subscribeToMemoryUpdates(FAMILY, (m) => updates.push(m), { onSubscribed: () => done() });
    return () => {};
  });

  await step('TEST 1 photo upload → path returned, file in storage', async () => {
    photoPath = await uploadMemory(PHOTO, FAMILY, { contentType: 'image/png' });
    assert(photoPath.startsWith(`${FAMILY}/`) && photoPath.endsWith('.png'), `unexpected path ${photoPath}`);
    const { data, error } = await supabase.storage.from('memories').list(FAMILY, { search: photoPath.split('/')[1] });
    assert(!error && data?.length === 1, 'photo not found in the memories bucket');
  });

  await step('TEST 2 memory created, recipient correct, status not_seen', async () => {
    memory = await sendMemory({ senderId: FAMILY, senderName: 'Maya', recipientId: SENIOR, photoPath, caption: '[e2e test] Beach, 1987' });
    assert(memory.recipient_id === SENIOR, 'wrong recipient');
    assert(memory.status === 'not_seen', `status is ${memory.status}`);
  });

  await step('TEST 3 realtime: senior receives the memory without refreshing', async () => {
    const got = await waitFor<Memory>('realtime INSERT', 15000, (done) => {
      const t = setInterval(() => { const m = arrivals.find((x) => x.id === memory.id); if (m) done(m); }, 100);
      return () => clearInterval(t);
    });
    assert(got.photo_path === photoPath, 'realtime row has the wrong photo path');
  });

  await step('TEST 4 senior fetches pending memory, signed photo URL works', async () => {
    const pending = await getPendingMemory(SENIOR);
    assert(pending?.id === memory.id, 'getPendingMemory did not return the new memory');
    await sameBytes(pending.photo_url, PHOTO);
    const fromRealtime = await withPhotoUrl(arrivals.find((x) => x.id === memory.id)!);
    await sameBytes(fromRealtime.photo_url, PHOTO);
  });

  await step('status → watching, family sees it live', async () => {
    const m = await updateMemoryStatus(memory.id, 'watching');
    assert(m.status === 'watching' && m.updated_at >= memory.updated_at, 'status/updated_at not updated');
    await waitFor<void>('family UPDATE watching', 15000, (done) => {
      const t = setInterval(() => updates.some((u) => u.id === memory.id && u.status === 'watching') && done(), 100);
      return () => clearInterval(t);
    });
  });

  await step('guard: status cannot jump to reacted without a reaction', async () => {
    const ok = await updateMemoryStatus(memory.id, 'reacted').then(() => true, () => false);
    assert(!ok, 'status was set to reacted with no reaction');
  });

  await step('TEST 5 reaction video upload → path returned', async () => {
    videoPath = await uploadReaction(VIDEO, memory.id, { contentType: 'video/quicktime' });
    assert(videoPath.startsWith(`${memory.id}/`) && videoPath.endsWith('.mov'), `unexpected path ${videoPath}`);
  });

  await step('TEST 6 reaction saved, memory id attached, status reacted', async () => {
    const r = await saveReaction(memory.id, videoPath, 7.4);
    assert(r.memory_id === memory.id && r.duration === 7, 'reaction row wrong');
    const { data } = await supabase.from('memories').select('status').eq('id', memory.id).single();
    assert(data?.status === 'reacted', `memory status is ${data?.status}`);
    await waitFor<void>('family UPDATE reacted', 15000, (done) => {
      const t = setInterval(() => updates.some((u) => u.id === memory.id && u.status === 'reacted') && done(), 100);
      return () => clearInterval(t);
    });
  });

  await step('TEST 7 family gets the reaction, signed video URL plays the same file', async () => {
    const byMemory = await getReactions({ memoryId: memory.id });
    assert(byMemory.length === 1 && byMemory[0].video_path === videoPath, 'getReactions(memoryId) wrong');
    await sameBytes(byMemory[0].video_url, VIDEO);
    const bySender = await getReactions({ senderId: FAMILY });
    assert(bySender.some((r) => r.id === byMemory[0].id), 'getReactions(senderId) missing the reaction');
    assert(bySender.every((r, i) => i === 0 || r.created_at >= bySender[i - 1].created_at), 'not chronological');
  });

  await step('guard: reacted is final, pending inbox no longer shows it', async () => {
    const back = await updateMemoryStatus(memory.id, 'not_seen').then(() => true, () => false);
    assert(!back, 'status went back from reacted');
    const pending = await getPendingMemory(SENIOR);
    assert(pending?.id !== memory.id, 'reacted memory still pending');
  });

  await step('guard: unknown people and wrong folders are refused', async () => {
    const stranger = await sendMemory({ senderId: FAMILY, senderName: 'Maya', recipientId: 'someone-else', photoPath, caption: '' })
      .then(() => true, () => false);
    assert(!stranger, 'memory to a non-demo recipient was accepted');
    const wrongFolder = await uploadMemory(PHOTO, 'intruder-9', { contentType: 'image/png' }).then(() => true, () => false);
    assert(!wrongFolder, 'upload outside a demo folder was accepted');
    const noFile = await sendMemory({ senderId: FAMILY, senderName: 'Maya', recipientId: SENIOR, photoPath: `${FAMILY}/never-uploaded.png` })
      .then(() => true, () => false);
    assert(!noFile, 'memory accepted for a photo that was never uploaded');
    const del = await supabase.from('memories').delete().eq('id', memory.id).select('id');
    assert(!del.data?.length, 'a memory was deleted with the public key');
  });

  unsubscribeSenior(); unsubscribeFamily();
  await supabase.removeAllChannels();
  console.log(`\nAll ${passed} checks passed.`);
}

main().then(() => process.exit(0), () => { console.error(`\nFailed after ${passed} passing checks.`); process.exit(1); });
