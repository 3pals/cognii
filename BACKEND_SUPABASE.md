# Cognii backend (Supabase): handoff

Two iPhones exchange a photo and a reaction video in real time through Supabase. No server of our own: the Expo app calls Supabase directly through `src/services/cogniiService.ts`. Everything runs on Supabase's **free plan**.

**Status (Dec 5):** built and tested end to end against the live project (11/11 checks, including all 7 acceptance tests). Not yet run inside the Expo app on real iPhones, because the Expo app isn't in this repo yet.

---

## 1. Supabase project

| | |
|---|---|
| Project | `Cognii-MemoryApp`, org **Cognii (FREE)**, region us-east-2 |
| Dashboard | supabase.com/dashboard → Cognii-MemoryApp |
| URL and key | Project Settings → API Keys. Ask Edward, or copy from the dashboard. Don't commit them: this repo is public. |

Already done on the live project: the tables, the security rules, live updates and both storage buckets. **Nothing to click.**

To rebuild it on a new free project: create the project with **Data API on**, **"Grant API access to new tables automatically" off** and **"Enable RLS automatically" on**. Then run the files in `supabase/migrations/` in name order in the SQL editor (or ask Claude to run them with the Supabase connector).

## 2. Database (`supabase/migrations/`)

| File | What it does |
|---|---|
| `20261205000000_create_cognii_tables.sql` | `memories`, `reactions`, indexes, status rules, security rules, live updates, both buckets and their storage rules |
| `20261205000100_require_uploaded_media.sql` | A memory or reaction is accepted only if its file is already in storage |
| `20261205000200_lock_rls_auto_enable.sql` | Stops the public key calling Supabase's auto-RLS helper (security check warning) |

**memories:** `id` uuid · `sender_id` · `sender_name` · `recipient_id` · `photo_path` · `caption` · `status` (`not_seen` / `watching` / `reacted`) · `created_at` · `updated_at`
**reactions:** `id` uuid · `memory_id` → memories.id · `video_path` · `duration` (seconds, 1–600) · `created_at`

Rules the database enforces (the app can't get around them):
- Only the demo IDs `maya-001` (family) and `dad-001` (senior) can be used. To add people, edit `cognii_demo_ids()` in the first migration and re-run that function.
- `updated_at` updates itself on every change.
- The app can change **only** `status`. It can't delete anything or edit other fields.
- **Reacted** can't be set by hand. Saving a reaction sets it in the same transaction, so the reaction and the status change save together or not at all. Once reacted, a memory stays reacted.
- Live updates are on for `memories`. They carry the row only, never the photo or video.

## 3. Storage

| Bucket | Private | Path | Limit | Types |
|---|---|---|---|---|
| `memories` | yes | `<sender_id>/<random>.jpg` | 15 MB | jpeg, png, heic, heif, webp |
| `reactions` | yes | `<memory_id>/<random>.mov` | 50 MB (free-plan max) | mp4, quicktime (iPhone .mov), webm |

Every file gets a new random name, and the app can't overwrite or delete files. Phones read media through **signed links that expire after 1 hour**.

## 4. Functions (`src/services/cogniiService.ts`)

Every function throws a `CogniiError` whose `message` is safe to show to a family member. `error.cause` holds the technical detail.

| Function | Who calls it | Returns |
|---|---|---|
| `uploadMemory(photoUri, senderId, { contentType? })` | Family | storage path |
| `sendMemory({ senderId, senderName, recipientId, photoPath, caption? })` | Family | `Memory` (status `not_seen`) |
| `getPendingMemory(recipientId)` | Senior, on open | `MemoryWithPhoto` (has `photo_url`) or `null` |
| `subscribeToMemories(recipientId, onNewMemory, { onSubscribed?, onError? })` | Senior | unsubscribe function |
| `withPhotoUrl(memory)` | Senior, for a memory that arrived live | `MemoryWithPhoto` |
| `updateMemoryStatus(memoryId, 'watching' \| 'not_seen')` | Senior | `Memory` |
| `uploadReaction(videoUri, memoryId, { contentType? })` | Senior / camera | storage path |
| `saveReaction(memoryId, videoPath, durationSeconds)` | Senior / camera | `Reaction` (memory becomes `reacted`) |
| `subscribeToMemoryUpdates(senderId, onUpdate, …)` | Family | unsubscribe function. Fires on "watching" and "reacted" |
| `getReactions({ memoryId } \| { senderId })` | Family | `ReactionWithVideo[]`, oldest first, each with `video_url` |

`photoUri` / `videoUri` is the local `file://` URI from expo-image-picker or expo-camera. Bytes (`ArrayBuffer`, `Uint8Array`, `Blob`) also work. The content type is read from the file extension; pass `contentType` when the picker gives you `mimeType`.

Types: `src/types/memory.ts`, `src/types/reaction.ts`. Helpers: `src/utils/storage.ts`. Client: `src/lib/supabase.ts`.

## 5. Environment variables

In the Expo app's `.env` (copy `.env.example`; `.env` is git-ignored):
```
EXPO_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_…
```
Only the **publishable** key goes in the app. Never the secret or service_role key; `src/lib/supabase.ts` refuses to start if given one.

## 6. Connecting the Expo app

1. Copy the `src/lib`, `src/services`, `src/types` and `src/utils` folders into the Expo app (keep the same layout).
2. `npx expo install @supabase/supabase-js react-native-url-polyfill`
3. At the very top of the app's entry file (`App.tsx` or `app/_layout.tsx`): `import 'react-native-url-polyfill/auto';`
4. Add the `.env` above, then restart Expo with `npx expo start -c` so it picks the values up.

**Family phone: send**
```ts
const asset = (await ImagePicker.launchCameraAsync({ quality: 0.8 })).assets?.[0];
if (asset) {
  const photoPath = await uploadMemory(asset.uri, 'maya-001', { contentType: asset.mimeType });
  await sendMemory({ senderId: 'maya-001', senderName: 'Maya', recipientId: 'dad-001', photoPath, caption });
}
```

**Senior phone: receive** (fetch on open *and* listen live; re-fetching on every connect catches anything sent while offline)
```ts
useEffect(() => {
  const refresh = () => getPendingMemory('dad-001').then(setMemory).catch(showError);
  const stop = subscribeToMemories('dad-001', (m) => withPhotoUrl(m).then(setMemory), { onSubscribed: refresh });
  return stop;
}, []);
// <Image source={{ uri: memory.photo_url }} />
```

**Senior phone: react** (camera developer)
```ts
await updateMemoryStatus(memory.id, 'watching');           // when the memory opens
const { uri } = await cameraRef.current.recordAsync();     // front camera + mic
const videoPath = await uploadReaction(uri, memory.id);    // .mov on iPhone
await saveReaction(memory.id, videoPath, seconds);         // memory → reacted
```
If `saveReaction` fails after the upload worked, call it again with the same `videoPath`; there's no need to upload again.

**Family phone: see reactions**
```ts
const stop = subscribeToMemoryUpdates('maya-001', async (m) => {
  if (m.status === 'reacted') setReactions(await getReactions({ memoryId: m.id }));
});
// whole storyline: await getReactions({ senderId: 'maya-001' })  → play r.video_url with expo-video
```

## 7. Tests

```
npm run test:supabase   # live end-to-end against the project in .env (~10 s)
npm run typecheck
```
Checked on Dec 5, all passing:

| # | Test | Result |
|---|---|---|
| 1 | Photo upload: file in storage, path returned | ✓ |
| 2 | Memory created, recipient correct, status `not_seen` | ✓ |
| 3 | Senior receives it live, no refresh (~0.4 s) | ✓ |
| 4 | Senior gets the pending memory; signed photo link downloads the same file | ✓ |
| 5 | Reaction video upload, path returned | ✓ |
| 6 | Reaction saved, right memory, status `reacted` (and the family hears it live) | ✓ |
| 7 | Family gets the reaction; signed video link downloads the same file | ✓ |
| + | `watching` reaches the family live; "reacted" can't be set by hand or undone; unknown people, wrong folders, missing files and deletes are refused | ✓ |

The existing web app's own tests (`npm test`, 10/10) still pass; that app is unchanged.

## 8. Known limits and open items

- **No sign-in (demo only).** The publishable key ships inside the app, so anyone who has it can read and add demo memories. The rules limit that to the two demo IDs, stop deletes and keep files private behind expiring links, but it **is not security**. Before real families use it: turn on Supabase anonymous sign-in (free) and add a family table so the rules check who is asking.
- **Not tested on real iPhones yet**, because there's no Expo app in the repo yet. Things to check on the devices: an iPhone `.mov` plays on the other phone through `expo-video`, and live updates resume after the phone sleeps (the `onSubscribed` re-fetch covers missed memories).
- **The test leaves its rows and files behind**, because the app has no delete rights by design. Clear them before a demo (below).
- **Reset for a demo:** in the SQL editor run `truncate public.reactions, public.memories;`, then empty both buckets under Storage. Or ask Claude to do it through the Supabase connector.
- **Free plan:** the project **pauses after 7 days without use**; restore it from the dashboard (about a minute). Storage limit is 1 GB in total.
- A video over 50 MB is refused (with a clear message); keep reactions short (the parent screen caps them well under that).
