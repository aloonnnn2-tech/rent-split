import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

// This app has no user accounts or login of any kind (see README/spec).
// Every DB access goes through this service-role client on the server;
// the anon key is never used and RLS on the `splits` table has no
// policies, so direct browser access is blocked by default. The
// edit_token embedded in a split's edit URL is the only "permission"
// check, enforced in the API route handlers, not at the DB layer.
export function createAdminClient() {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (!url || !serviceRoleKey) {
    throw new Error(
      "Missing Supabase credentials -- set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local."
    );
  }

  return createSupabaseClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
