import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL?.trim()
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

/** True when both Supabase build-time variables are present. */
export const backendEnabled = Boolean(url && anonKey)

/**
 * Browser client. The anon key is safe to ship; table access is controlled by
 * the RLS policies in supabase/schema.sql. Null keeps the app usable in local
 * demo mode when no Supabase project is configured.
 */
export const supabase: SupabaseClient | null =
  url && anonKey
    ? createClient(url, anonKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : null
