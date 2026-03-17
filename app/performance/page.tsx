import { Nav } from "@/components/nav";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/state";
import { requireActiveOrgId } from "@/lib/auth/session";
import { listLatencyRollups } from "@/lib/queries/dashboard";
export default async function PerformancePage() {
  const { orgId } = await requireActiveOrgId();
  const rows = await listLatencyRollups(orgId);
  return <main><h1 className="text-3xl font-semibold">Performance</h1><p className="mt-2 text-slate-400">This version uses minute rollups to keep trend queries fast. Production scale would add histogram buckets or sketch-based summaries.</p><Nav />{rows.length === 0 ? <EmptyState title="No trace data yet" body="Trace events will create per-minute latency rollups and slow operation lists." /> : <div className="space-y-4">{rows.map((r: any) => { const avg = Math.round(r.sum_duration_ms / Math.max(1, r.sample_count)); return <Card key={r.id}><div className="flex items-center justify-between gap-4"><div><div className="font-medium">{r.operation}</div><div className="mt-1 text-sm text-slate-400">{new Date(r.metric_minute).toLocaleString()}</div></div><div className="text-right text-sm text-slate-400"><div>Samples: {r.sample_count}</div><div>Avg: {avg}ms</div><div>Range: {r.min_duration_ms}ms – {r.max_duration_ms}ms</div></div></div></Card>; })}</div>}</main>;
}
