import { LoginForm } from "@/components/auth/login-form";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; message?: string }> }) {
  const params = await searchParams;
  const nextPath = params.next ?? "/org-select";
  return (
    <main className="mx-auto flex min-h-[80vh] max-w-5xl items-center justify-center">
      <div className="grid gap-10 md:grid-cols-2 md:items-center">
        <div>
          <p className="text-sm uppercase tracking-[0.2em] text-sky-400">Observa Lite</p>
          <h1 className="mt-3 text-4xl font-semibold">Sign in to your observability workspace</h1>
          <p className="mt-4 max-w-xl text-slate-400">
            Submission-focused auth: email/password login, workspace bootstrap, org selection, role-aware invitations, and RLS-backed dashboard reads.
          </p>
          <p className="mt-4 text-sm text-slate-500">
            For local setup, disable <span className="text-slate-300">Confirm email</span> in Supabase Auth &gt; Providers &gt; Email so signup immediately returns a session.
          </p>
          {params.message ? <p className="mt-4 rounded-2xl border border-amber-900 bg-amber-950/30 px-4 py-3 text-sm text-amber-100">{params.message}</p> : null}
        </div>
        <LoginForm nextPath={nextPath} />
      </div>
    </main>
  );
}
