// Cognii web app store. Called only by the Cognii server (Vercel), which proves itself with a shared key.
// The table and bucket have no public write access: this function is the only way in.
// Deployed to the Supabase project as the edge function "cognii-web" with JWT verification off (it checks its own key).
// Tables: see supabase/web_store.sql.
import { createClient } from 'jsr:@supabase/supabase-js@2';

const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
// SHA-256 of the shared key. The key itself lives only in Vercel (COGNII_STORE_KEY).
const KEY_HASH = '40f409f660f588e5a4d47e0bef4bd8be09db2507037e2b6d8d3a3c54a81ebf78';
const BUCKET = 'web-media';
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
async function sha(s: string) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
  if ((await sha(req.headers.get('x-cognii-key') || '')) !== KEY_HASH) return json({ error: 'forbidden' }, 403);
  const b = await req.json().catch(() => ({}));
  const code = String(b.code || '').toUpperCase();
  try {
    if (b.op === 'get') {
      let { data: row, error } = await sb.from('web_families').select('data,rev,parent_seen').eq('code', code).maybeSingle();
      if (error) throw error;
      // The parent's screen checks in every second; write its heartbeat at most every 3 s.
      if (row && b.touch && (!row.parent_seen || Date.now() - Date.parse(row.parent_seen) > 3000)) {
        const now = new Date().toISOString();
        await sb.from('web_families').update({ parent_seen: now }).eq('code', code);
        row = { ...row, parent_seen: now };
      }
      return json({ row });
    }
    if (b.op === 'create') {
      const { error } = await sb.from('web_families').insert({ code, data: b.data, rev: 1 });
      if (error && error.code !== '23505') throw error;
      return json({ ok: !error });
    }
    if (b.op === 'put') {
      // Compare-and-set: the write lands only if nobody else wrote since this copy was read.
      const { data, error } = await sb.from('web_families').update({ data: b.data, rev: b.rev + 1, updated_at: new Date().toISOString() })
        .eq('code', code).eq('rev', b.rev).select('rev');
      if (error) throw error;
      return json({ ok: !!(data && data.length) });
    }
    if (b.op === 'sign') {
      const { data, error } = await sb.storage.from(BUCKET).createSignedUploadUrl(String(b.name));
      if (error) throw error;
      return json({ url: data.signedUrl });
    }
    if (b.op === 'read') {
      // A 1-hour link to one file in the private bucket. No link if the file is gone.
      const { data, error } = await sb.storage.from(BUCKET).createSignedUrl(String(b.name), 3600);
      return json({ url: error ? null : data.signedUrl });
    }
    if (b.op === 'del') {
      const names = (Array.isArray(b.names) ? b.names : []).map(String).filter(Boolean);
      if (names.length) { const { error } = await sb.storage.from(BUCKET).remove(names); if (error) throw error; }
      return json({ ok: true });
    }
    return json({ error: 'unknown op' }, 400);
  } catch (e) {
    console.error(e);
    return json({ error: String((e as Error)?.message || e) }, 500);
  }
});
