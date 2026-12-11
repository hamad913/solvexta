// Creates the server-only Supabase client.
import { createClient } from '@supabase/supabase-js';
import { env } from '../config/env.js';

export function getSupabaseClient() {
  if (!env.supabaseUrl || !env.supabaseServiceRoleKey) return null;
  return createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
