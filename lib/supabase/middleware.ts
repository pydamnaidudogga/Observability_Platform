import { CookieMethodsServer, createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { clientEnv } from "@/lib/env/client";

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

   const cookieMethods: CookieMethodsServer = {
      getAll() { return request.cookies.getAll() },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options))
      },
    }
 
    const supabase = createServerClient(
      clientEnv.supabaseUrl, clientEnv.supabaseAnonKey,
      { cookies: cookieMethods }
    )

  await supabase.auth.getUser();
  return response;
}
