import { Nav } from "@/components/nav";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/state";
import { requireActiveOrgId } from "@/lib/auth/session";
import { listAlerts } from "@/lib/queries/dashboard";
export default async function AlertsPage() {
  const { orgId } = await requireActiveOrgId();
  const alerts = await listAlerts(orgId);
  return <main><h1 className="text-3xl font-semibold">Alerts</h1><p className="mt-2 text-slate-400">Sudden error spikes, gradual latency drift, and activity drops are treated as different anomaly problems.</p><Nav />{alerts.length === 0 ? <EmptyState title="No alerts are active" body="Detection jobs need enough baseline data before they can generate meaningful anomalies." /> : <div className="space-y-4">{alerts.map((a:any) => <Card key={a.id} className="border-amber-900/70 bg-amber-950/20"><div className="text-lg font-semibold">{a.title}</div><div className="mt-2 grid gap-3 text-sm text-slate-300 md:grid-cols-4"><div>Type: {a.kind}</div><div>Current: {a.current_value}</div><div>Baseline: {a.baseline_value}</div><div>Deviation: {a.deviation_duration_minutes}m</div></div><div className="mt-2 text-xs text-slate-400">{new Date(a.created_at).toLocaleString()}</div></Card>)}</div>}</main>;
}
