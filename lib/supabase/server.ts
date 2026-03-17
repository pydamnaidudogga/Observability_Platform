import { cookies } from "next/headers";
import { CookieMethodsServer, createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { clientEnv } from "@/lib/env/client";
import { serverEnv } from "@/lib/env/server";

export async function createUserServerClient() {
  const cookieStore = await cookies();
 const cookieMethods: CookieMethodsServer = {
      getAll() { return cookieStore.getAll() },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) =>
          cookieStore.set(name, value, options))
      },
    }
 
    return createServerClient(
     clientEnv.supabaseUrl, clientEnv.supabaseAnonKey,
      { cookies: cookieMethods }
    )
  
     
}

export function createServiceClient() {

  return createClient(clientEnv.supabaseUrl, serverEnv.supabaseServiceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
