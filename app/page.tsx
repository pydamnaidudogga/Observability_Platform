import { Nav } from "@/components/nav";
import { Card } from "@/components/ui/card";
import { requireActiveOrgId } from "@/lib/auth/session";
import { getOverview, listAlerts, listIssues } from "@/lib/queries/dashboard";
export default async function OverviewPage() {
  const { orgId } = await requireActiveOrgId();
  const [overview, issues, alerts] = await Promise.all([getOverview(orgId), listIssues(orgId), listAlerts(orgId)]);
  return <main>
    <div className="mb-6"><p className="text-sm uppercase tracking-[0.2em] text-sky-400">Observa Lite</p><h1 className="mt-2 text-3xl font-semibold">Multi-tenant observability dashboard</h1><p className="mt-3 max-w-3xl text-slate-400">Demo org seeded with issue tracking, session activity, trace rollups, and one anomaly alert.</p></div>
    <Nav />
    <div className="grid gap-4 md:grid-cols-4">
      <Card><div className="text-sm text-slate-400">Open issues</div><div className="mt-2 text-3xl font-semibold">{overview.openIssues}</div></Card>
      <Card><div className="text-sm text-slate-400">Open alerts</div><div className="mt-2 text-3xl font-semibold">{overview.openAlerts}</div></Card>
      <Card><div className="text-sm text-slate-400">Sessions</div><div className="mt-2 text-3xl font-semibold">{overview.sessions24h}</div></Card>
      <Card><div className="text-sm text-slate-400">Avg latency</div><div className="mt-2 text-3xl font-semibold">{overview.avgLatencyMs}ms</div></Card>
    </div>
    <div className="mt-8 grid gap-4 md:grid-cols-2">
      <Card><h2 className="text-xl font-semibold">Recent issues</h2><div className="mt-4 space-y-3">{issues.slice(0,5).map((i:any) => <a key={i.id} href={`/issues/${i.id}`} className="block rounded-xl border border-slate-800 p-3 hover:border-sky-700"><div className="font-medium">{i.title}</div><div className="mt-1 text-sm text-slate-400">{i.occurrence_count} occurrences · {i.affected_users} affected users</div></a>)}</div></Card>
      <Card><h2 className="text-xl font-semibold">Recent alerts</h2><div className="mt-4 space-y-3">{alerts.slice(0,5).map((a:any) => <div key={a.id} className="rounded-xl border border-amber-900/70 bg-amber-950/20 p-3"><div className="font-medium">{a.title}</div><div className="mt-1 text-sm text-slate-400">Current {a.current_value} · Baseline {a.baseline_value} · {a.deviation_duration_minutes}m</div></div>)}</div></Card>
    </div>
  </main>;
}
