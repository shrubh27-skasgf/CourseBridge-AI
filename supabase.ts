import { createBrowserClient } from '@supabase/ssr';

export function getSupabase() {
  // Supabase's current Vercel integration provides a publishable key.
  // Keep the older anon-key name supported for existing deployments.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createBrowserClient(url.replace(/\/$/, ''), key);
}
