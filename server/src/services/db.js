import { createClient } from '@supabase/supabase-js';
import config from '../config/env.js';

let client = null;

export function getSupabase() {
  if (client) return client;

  if (!config.supabaseUrl || !config.supabaseServiceRoleKey) {
    throw new Error(
      'Supabase is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in the environment (or server/.env).'
    );
  }

  client = createClient(config.supabaseUrl, config.supabaseServiceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}

export async function connectDatabase() {
  return getSupabase();
}

export async function disconnectDatabase() {
  client = null;
}
