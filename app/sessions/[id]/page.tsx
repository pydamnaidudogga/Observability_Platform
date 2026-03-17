import { Nav } from "@/components/nav";
import { Card } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/state";
import { requireActiveOrgId } from "@/lib/auth/session";
import { getSession } from "@/lib/queries/dashboard";
export default async function SessionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { orgId } = await requireActiveOrgId();
  try {
    const { session, events } = await getSession(orgId, id);
    return <main><h1 className="text-3xl font-semibold">Session timeline</h1><p className="mt-2 text-slate-400">A practical 5-day version of replayable sessions: ordered event timeline with path and properties context.</p><Nav />
      <Card><div className="font-medium">Session {session.external_session_id ?? session.id}</div><div className="mt-2 text-sm text-slate-400">{new Date(session.started_at).toLocaleString()} → {session.ended_at ? new Date(session.ended_at).toLocaleString() : "In progress"}</div><div className="mt-1 text-sm text-slate-400">User: {session.identified_user_id ?? session.anonymous_id ?? "Unknown"} · Events: {session.event_count}</div></Card>
      <div className="mt-6 space-y-3">{events.map((e:any) => <Card key={e.id}><div className="font-medium">{e.event_name}</div><div className="mt-1 text-sm text-slate-400">{new Date(e.happened_at).toLocaleString()}</div>{e.path ? <div className="mt-2 text-sm">Path: {e.path}</div> : null}<pre className="mt-3 overflow-x-auto rounded-xl bg-slate-950 p-3 text-xs text-slate-300">{JSON.stringify(e.properties ?? {}, null, 2)}</pre></Card>)}</div></main>;
  } catch {
    return <ErrorState title="Session could not be loaded" body="The session may not exist or seed data has not been applied." />;
  }
}
