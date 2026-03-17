"use client";

import { useState } from "react";
import { createBrowserSupabaseClient } from "@/lib/supabase/browser";

export function LoginForm({ nextPath = "/org-select" }: { nextPath?: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setStatus(null);
    const supabase = createBrowserSupabaseClient();

    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
        },
      });

      setLoading(false);
      if (error) return setError(error.message);
      if (data.session) {
        window.location.href = nextPath;
        return;
      }
      setStatus("Account created. If Supabase email confirmation is enabled, confirm the email first. For local demos, disable Confirm email in Supabase Auth > Providers > Email.");
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) return setError(error.message);
    window.location.href = nextPath;
  }

  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6 shadow-2xl shadow-slate-950/40">
      <div className="mb-5 flex gap-2 text-sm">
        {[
          ["signin", "Password sign in"],
          ["signup", "Create account"],
        ].map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setMode(value as "signin" | "signup")}
            className={`rounded-full border px-4 py-2 ${mode === value ? "border-sky-500 bg-sky-500/10 text-sky-300" : "border-slate-700 text-slate-300"}`}
          >
            {label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === "signup" ? (
          <label className="block">
            <span className="mb-2 block text-sm text-slate-300">Full name</span>
            <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-sky-600" />
          </label>
        ) : null}

        <label className="block">
          <span className="mb-2 block text-sm text-slate-300">Email</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-sky-600" />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm text-slate-300">Password</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-sky-600" />
        </label>

        {error ? <p className="rounded-2xl border border-rose-900 bg-rose-950/30 px-4 py-3 text-sm text-rose-200">{error}</p> : null}
        {status ? <p className="rounded-2xl border border-emerald-900 bg-emerald-950/30 px-4 py-3 text-sm text-emerald-200">{status}</p> : null}

        <button disabled={loading} className="w-full rounded-2xl bg-sky-500 px-4 py-3 font-medium text-slate-950 hover:bg-sky-400 disabled:opacity-60">
          {loading ? "Working..." : mode === "signup" ? "Create account" : "Sign in"}
        </button>
      </form>
    </div>
  );
}
