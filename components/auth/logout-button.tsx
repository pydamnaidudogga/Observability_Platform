"use client";

import { createBrowserSupabaseClient } from "@/lib/supabase/browser";

export function LogoutButton() {
  return (
    <button
      onClick={async () => {
        const supabase = createBrowserSupabaseClient();
        await supabase.auth.signOut();
        window.location.href = "/login";
      }}
      className="rounded-full border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:border-rose-700 hover:text-white"
    >
      Sign out
    </button>
  );
}
