// One shared Supabase client for the Expo app (and the Node test script).
//
// Expo: put the two values in the app's .env (see .env.example). Expo inlines
// EXPO_PUBLIC_* at build time, so they must be read as process.env.EXPO_PUBLIC_… literally.
// In the Expo app's entry file (App.tsx or app/_layout.tsx) add, once, at the very top:
//   import 'react-native-url-polyfill/auto';
//
// Only the publishable (anon) key belongs here. Never the service role / secret key.
import { createClient } from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !key) {
  throw new Error(
    'Supabase is not configured: set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY (see .env.example).',
  );
}
if (key.startsWith('sb_secret_') || /service_role/.test(key)) {
  throw new Error('That is a secret Supabase key. Use the publishable (anon) key in the app.');
}

export const supabase = createClient(url, key, {
  // No sign-in in the demo build yet, so there is no session to store or refresh.
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
});
