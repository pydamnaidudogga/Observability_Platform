import { createUserServerClient } from "@/lib/supabase/server";

async function userClient() {
  return createUserServerClient();
}

export async function getOverview(orgId: string) {
  const supabase = await userClient();
  const [issuesRes, alertsRes, sessionsRes, latencyRes] = await Promise.all([
    supabase.from("issues").select("id", { count: "exact", head: true }).eq("org_id", orgId).eq("status", "open"),
    supabase.from("alerts").select("id", { count: "exact", head: true }).eq("org_id", orgId).eq("status", "open"),
    supabase.from("sessions").select("id", { count: "exact", head: true }).eq("org_id", orgId),
    supabase.from("latency_rollups_minute").select("sum_duration_ms,sample_count").eq("org_id", orgId),
  ]);
  if (issuesRes.error) throw issuesRes.error;
  if (alertsRes.error) throw alertsRes.error;
  if (sessionsRes.error) throw sessionsRes.error;
  if (latencyRes.error) throw latencyRes.error;
  const totalDuration = (latencyRes.data ?? []).reduce((a, r) => a + r.sum_duration_ms, 0);
  const totalSamples = (latencyRes.data ?? []).reduce((a, r) => a + r.sample_count, 0);
  return { openIssues: issuesRes.count ?? 0, openAlerts: alertsRes.count ?? 0, sessions24h: sessionsRes.count ?? 0, avgLatencyMs: totalSamples ? Math.round(totalDuration / totalSamples) : 0 };
}
export async function listIssues(orgId: string) {
  const { data, error } = await (await userClient()).from("issues").select("*").eq("org_id", orgId).order("last_seen_at", { ascending: false }).limit(50);
  if (error) throw error; return data ?? [];
}
export async function getIssue(orgId: string, issueId: string) {
  const supabase = await userClient();
  const [{ data: issue, error: issueError }, { data: occurrences, error: occError }, { data: alerts, error: alertError }] = await Promise.all([
    supabase.from("issues").select("*").eq("org_id", orgId).eq("id", issueId).single(),
    supabase.from("issue_occurrences").select("*").eq("org_id", orgId).eq("issue_id", issueId).order("happened_at", { ascending: false }).limit(20),
    supabase.from("alerts").select("*").eq("org_id", orgId).eq("issue_id", issueId).order("created_at", { ascending: false }).limit(10)
  ]);
  if (issueError) throw issueError; if (occError) throw occError; if (alertError) throw alertError;
  return { issue, occurrences: occurrences ?? [], alerts: alerts ?? [] };
}
export async function listSessions(orgId: string) {
  const { data, error } = await (await userClient()).from("sessions").select("id, external_session_id, started_at, ended_at, identified_user_id, anonymous_id, event_count").eq("org_id", orgId).order("started_at", { ascending: false }).limit(50);
  if (error) throw error; return data ?? [];
}
export async function getSession(orgId: string, sessionId: string) {
  const supabase = await userClient();
  const [{ data: session, error: sessionError }, { data: events, error: eventError }] = await Promise.all([
    supabase.from("sessions").select("*").eq("org_id", orgId).eq("id", sessionId).single(),
    supabase.from("session_events").select("*").eq("org_id", orgId).eq("session_id", sessionId).order("happened_at", { ascending: true })
  ]);
  if (sessionError) throw sessionError; if (eventError) throw eventError;
  return { session, events: events ?? [] };
}
export async function listLatencyRollups(orgId: string) {
  const { data, error } = await (await userClient()).from("latency_rollups_minute").select("*").eq("org_id", orgId).order("metric_minute", { ascending: true }).limit(300);
  if (error) throw error; return data ?? [];
}
export async function listAlerts(orgId: string) {
  const { data, error } = await (await userClient()).from("alerts").select("*").eq("org_id", orgId).order("created_at", { ascending: false }).limit(50);
  if (error) throw error; return data ?? [];
}
