import { Nav } from "@/components/nav";
import { Card } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/state";
import { requireActiveOrgId } from "@/lib/auth/session";
import { getIssue } from "@/lib/queries/dashboard";
export default async function IssueDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { orgId } = await requireActiveOrgId();
  try {
    const { issue, occurrences, alerts } = await getIssue(orgId, id);
    return <main><h1 className="text-3xl font-semibold">Issue detail</h1><p className="mt-2 text-slate-400">Stack traces, counts, timeline, and anomaly context are shown immediately.</p><Nav />
      <Card><div className="text-2xl font-semibold">{issue.title}</div><div className="mt-3 grid gap-3 text-sm text-slate-400 md:grid-cols-4"><div>Status: {issue.status}</div><div>Occurrences: {issue.occurrence_count}</div><div>Affected users: {issue.affected_users}</div><div>Last seen: {new Date(issue.last_seen_at).toLocaleString()}</div></div></Card>
      <div className="mt-6 grid gap-4 md:grid-cols-2"><Card><h2 className="text-xl font-semibold">Timeline / occurrences</h2><div className="mt-4 space-y-4">{occurrences.map((o:any) => <div key={o.id} className="rounded-xl border border-slate-800 p-3"><div className="font-medium">{o.error_type}</div><div className="mt-1 text-sm text-slate-400">{new Date(o.happened_at).toLocaleString()}</div><div className="mt-2 text-sm">{o.message}</div></div>)}</div></Card>
      <Card><h2 className="text-xl font-semibold">Latest stack trace</h2><pre className="mt-4 overflow-x-auto whitespace-pre-wrap rounded-xl bg-slate-950 p-4 text-xs text-slate-300">{occurrences[0]?.stack_trace ?? "No stack trace captured yet."}</pre><h3 className="mt-6 text-lg font-semibold">Anomaly context</h3>{alerts.length === 0 ? <p className="mt-2 text-sm text-slate-400">No active anomaly tied to this issue.</p> : <div className="mt-3 space-y-3">{alerts.map((a:any) => <div key={a.id} className="rounded-xl border border-amber-900/70 bg-amber-950/20 p-3"><div className="font-medium">{a.title}</div><div className="mt-1 text-sm text-slate-400">Current {a.current_value} · baseline {a.baseline_value} · deviation {a.deviation_duration_minutes}m</div></div>)}</div>}</Card></div></main>;
  } catch {
    return <ErrorState title="Issue could not be loaded" body="The issue may not exist for this org, or database policies are blocking access." />;
  }
}
