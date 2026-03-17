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
          {params.message ? <p className="mt-4 rounded-2xl border border-amber-900 bg-amber-950/30 px-4 py-3 text-sm text-amber-100">{params.message}</p> : null}
        </div>
        <LoginForm nextPath={nextPath} />
      </div>
    </main>
  );
}
