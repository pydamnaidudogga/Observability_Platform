import { redirect } from "next/navigation";
import { Card } from "@/components/ui/card";
import { getMemberships } from "@/lib/auth/session";

export default async function OrgSelectPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  const memberships = await getMemberships();
  if (memberships.length === 1) {
    redirect(`/api/auth/select-org?orgId=${memberships[0].org_id}`);
  }

  return (
    <main>
      <h1 className="text-3xl font-semibold">Choose an organisation</h1>
      <p className="mt-2 text-slate-400">You can belong to multiple organisations with different roles. Your dashboard and invitations are scoped to the org you choose here.</p>
      {params.error ? <p className="mt-4 rounded-2xl border border-rose-900 bg-rose-950/30 px-4 py-3 text-sm text-rose-200">{params.error}</p> : null}
      {memberships.length === 0 ? (
        <Card className="mt-6 max-w-2xl">
          <h2 className="text-2xl font-semibold">Create your first workspace</h2>
          <p className="mt-2 text-slate-400">New users can bootstrap a workspace immediately. After that, invite teammates from the Members page.</p>
          <form action="/api/orgs/bootstrap" method="post" className="mt-4 flex flex-col gap-4 md:flex-row">
            <input name="name" required placeholder="Acme Observability" className="flex-1 rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-sky-600" />
            <button className="rounded-2xl bg-sky-500 px-5 py-3 font-medium text-slate-950 hover:bg-sky-400">Create workspace</button>
          </form>
        </Card>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {memberships.map((membership: any) => (
            <Card key={membership.id}>
              <div className="text-xl font-semibold">{membership.organizations.name}</div>
              <div className="mt-1 text-sm text-slate-400">Slug: {membership.organizations.slug}</div>
              <div className="mt-1 text-sm text-slate-400">Role: {membership.role}</div>
              <a href={`/api/auth/select-org?orgId=${membership.org_id}`} className="mt-4 inline-flex rounded-full border border-sky-700 px-4 py-2 text-sm text-sky-300 hover:bg-sky-500/10">Open dashboard</a>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
