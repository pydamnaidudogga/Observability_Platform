import { NextResponse } from "next/server";
import { CookieMethodsServer, createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { clientEnv } from "@/lib/env/client";
import { serverEnv } from "@/lib/env/server";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const next = requestUrl.searchParams.get("next") ?? "/org-select";
  const cookieStore = await cookies();
const cookieMethods: CookieMethodsServer = {
      getAll() { return cookieStore.getAll() },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) =>
          cookieStore.set(name, value, options))
      },
    }
 
    const supabase = createServerClient(
      clientEnv.supabaseUrl, clientEnv.supabaseAnonKey,
      { cookies: cookieMethods }
    )
 

  if (code) {
    await supabase.auth.exchangeCodeForSession(code);
  }

  return NextResponse.redirect(new URL(next, serverEnv.appBaseUrl));
}
