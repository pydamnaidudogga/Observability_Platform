import type { IngestEventInput } from "@/lib/validation/events";
import { createServiceClient } from "@/lib/supabase/server";
import { buildErrorFingerprint } from "@/lib/observability/fingerprint";
export async function processBatch(input: { orgId: string; apiKeyId: string; events: IngestEventInput[] }) {
  const supabase = createServiceClient();
  const now = new Date().toISOString();
  for (const event of input.events) {
    const common = { org_id: input.orgId, external_event_id: event.externalEventId, happened_at: event.happenedAt, session_id: event.sessionId ?? null, anonymous_id: event.anonymousId ?? null, identified_user_id: event.userId ?? null, received_via_api_key_id: input.apiKeyId, type: event.type, payload: event.payload };
    const { data: raw, error: rawError } = await supabase.from("raw_events").upsert(common, { onConflict: "org_id,external_event_id" }).select("id").single();
    if (rawError) throw rawError;
    if (event.type === "error") {
      const fingerprint = buildErrorFingerprint({ errorType: event.payload.errorType, message: event.payload.message, stackTrace: event.payload.stackTrace });
      const title = `${event.payload.errorType}: ${event.payload.message}`.slice(0, 200);
      await supabase.from("issues").upsert({ org_id: input.orgId, fingerprint, title, first_seen_at: event.happenedAt, last_seen_at: event.happenedAt, last_event_at: event.happenedAt, occurrence_count: 1, affected_users: event.userId ? 1 : 0, status: "open" }, { onConflict: "org_id,fingerprint" });
      const { data: issue } = await supabase.from("issues").select("id, occurrence_count, affected_users, status").eq("org_id", input.orgId).eq("fingerprint", fingerprint).single();
      if (issue) {
        await supabase.from("issues").update({ last_seen_at: event.happenedAt, last_event_at: event.happenedAt, occurrence_count: issue.occurrence_count + 1, affected_users: event.userId ? issue.affected_users + 1 : issue.affected_users, status: "open", resurfaced_at: issue.status === "resolved" ? event.happenedAt : null }).eq("id", issue.id);
        await supabase.from("issue_occurrences").upsert({ org_id: input.orgId, issue_id: issue.id, raw_event_id: raw.id, happened_at: event.happenedAt, identified_user_id: event.userId ?? null, anonymous_id: event.anonymousId ?? null, stack_trace: event.payload.stackTrace, message: event.payload.message, error_type: event.payload.errorType }, { onConflict: "org_id,raw_event_id" });
      }
    }
    if (event.type === "activity") {
      if (event.sessionId) {
        await supabase.from("sessions").upsert({ org_id: input.orgId, external_session_id: event.sessionId, anonymous_id: event.anonymousId ?? null, identified_user_id: event.userId ?? null, started_at: event.happenedAt, ended_at: event.happenedAt, event_count: 1 }, { onConflict: "org_id,external_session_id" });
        const { data: session } = await supabase.from("sessions").select("id, event_count").eq("org_id", input.orgId).eq("external_session_id", event.sessionId).single();
        if (session) {
          await supabase.from("sessions").update({ ended_at: event.happenedAt, identified_user_id: event.userId ?? null, event_count: session.event_count + 1 }).eq("id", session.id);
          await supabase.from("session_events").upsert({ org_id: input.orgId, session_id: session.id, raw_event_id: raw.id, happened_at: event.happenedAt, event_name: event.payload.name, path: event.payload.path ?? null, properties: event.payload.properties ?? {} }, { onConflict: "org_id,raw_event_id" });
        }
      }
      const minute = event.happenedAt.slice(0,16) + ":00Z";
      await supabase.from("activity_rollups_minute").upsert({ org_id: input.orgId, metric_minute: minute, event_name: event.payload.name, count_events: 1 }, { onConflict: "org_id,metric_minute,event_name" });
      const { data: agg } = await supabase.from("activity_rollups_minute").select("id, count_events").eq("org_id", input.orgId).eq("metric_minute", minute).eq("event_name", event.payload.name).single();
      if (agg) await supabase.from("activity_rollups_minute").update({ count_events: agg.count_events + 1 }).eq("id", agg.id);
      if (event.anonymousId && event.userId) await supabase.from("identity_links").upsert({ org_id: input.orgId, anonymous_id: event.anonymousId, identified_user_id: event.userId, linked_at: now }, { onConflict: "org_id,anonymous_id,identified_user_id" });
    }
    if (event.type === "trace") {
      await supabase.from("traces").upsert({ org_id: input.orgId, raw_event_id: raw.id, happened_at: event.happenedAt, operation: event.payload.operation, route: event.payload.route ?? null, duration_ms: event.payload.durationMs, status: event.payload.status }, { onConflict: "org_id,raw_event_id" });
      const minute = event.happenedAt.slice(0,16) + ":00Z";
      await supabase.from("latency_rollups_minute").upsert({ org_id: input.orgId, metric_minute: minute, operation: event.payload.operation, sample_count: 1, sum_duration_ms: event.payload.durationMs, min_duration_ms: event.payload.durationMs, max_duration_ms: event.payload.durationMs }, { onConflict: "org_id,metric_minute,operation" });
      const { data: existing } = await supabase.from("latency_rollups_minute").select("id, sample_count, sum_duration_ms, min_duration_ms, max_duration_ms").eq("org_id", input.orgId).eq("metric_minute", minute).eq("operation", event.payload.operation).single();
      if (existing) await supabase.from("latency_rollups_minute").update({ sample_count: existing.sample_count + 1, sum_duration_ms: existing.sum_duration_ms + event.payload.durationMs, min_duration_ms: Math.min(existing.min_duration_ms, event.payload.durationMs), max_duration_ms: Math.max(existing.max_duration_ms, event.payload.durationMs) }).eq("id", existing.id);
    }
  }
}
