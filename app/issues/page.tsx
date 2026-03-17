import { Nav } from "@/components/nav";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/state";
import { requireActiveOrgId } from "@/lib/auth/session";
import { listIssues } from "@/lib/queries/dashboard";
export default async function IssuesPage() {
  const { orgId } = await requireActiveOrgId();
  const issues = await listIssues(orgId);
  return <main><h1 className="text-3xl font-semibold">Issues</h1><p className="mt-2 text-slate-400">Grouping is fingerprint-based, not exact-message matching, so dynamic values do not fragment the same bug.</p><Nav />{issues.length === 0 ? <EmptyState title="No issues in this time window" body="Try widening the window or check if ingestion has started." /> : <div className="space-y-4">{issues.map((i:any) => <Card key={i.id}><a href={`/issues/${i.id}`} className="text-lg font-semibold">{i.title}</a><div className="mt-2 grid gap-3 text-sm text-slate-400 md:grid-cols-4"><div>Status: {i.status}</div><div>Occurrences: {i.occurrence_count}</div><div>Affected users: {i.affected_users}</div><div>Last seen: {new Date(i.last_seen_at).toLocaleString()}</div></div></Card>)}</div>}</main>;
}
