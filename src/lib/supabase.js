import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const supabasePublishableKey = (
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || ''
).trim();

/**
 * True when both required public Vite environment variables are present.
 * Only the browser-safe publishable key is ever accepted here.
 */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey);

/**
 * Single shared Supabase browser client using PKCE flow.
 * `detectSessionInUrl` is false because /auth/callback and /reset-password
 * explicitly process codes/hashes once to prevent duplicate session exchanges
 * or callback loops under React StrictMode.
 */
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabasePublishableKey, {
      auth: {
        flowType: 'pkce',
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    })
  : null;
