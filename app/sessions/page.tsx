import { Nav } from "@/components/nav";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/state";
import { requireActiveOrgId } from "@/lib/auth/session";
import { listSessions } from "@/lib/queries/dashboard";
export default async function SessionsPage() {
  const { orgId } = await requireActiveOrgId();
  const sessions = await listSessions(orgId);
  return <main><h1 className="text-3xl font-semibold">Sessions</h1><p className="mt-2 text-slate-400">Anonymous activity is linked retroactively once an identify event arrives.</p><Nav />{sessions.length === 0 ? <EmptyState title="No sessions yet" body="Once activity events arrive with session IDs, timelines will appear here." /> : <div className="space-y-4">{sessions.map((s:any) => <Card key={s.id}><a href={`/sessions/${s.id}`} className="text-lg font-semibold">Session {s.id.slice(0,8)}</a><div className="mt-2 grid gap-3 text-sm text-slate-400 md:grid-cols-4"><div>Started: {new Date(s.started_at).toLocaleString()}</div><div>Ended: {s.ended_at ? new Date(s.ended_at).toLocaleString() : "In progress"}</div><div>Events: {s.event_count}</div><div>User: {s.identified_user_id ?? s.anonymous_id ?? "Unknown"}</div></div></Card>)}</div>}</main>;
}
