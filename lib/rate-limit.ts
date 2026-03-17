import { createServiceClient } from "@/lib/supabase/server";
export async function enforceOrgRateLimit(orgId: string, limit = 2000) {
  const supabase = createServiceClient();
  const bucketKey = `${orgId}:${new Date().toISOString().slice(0,16)}`;
  const { data } = await supabase.from("rate_limit_buckets").select("id, request_count").eq("bucket_key", bucketKey).maybeSingle();
  if (!data) {
    const { error } = await supabase.from("rate_limit_buckets").insert({ org_id: orgId, bucket_key: bucketKey, request_count: 1, bucket_start_at: new Date().toISOString(), window_minutes: 1 });
    if (error) throw error; return;
  }
  if (data.request_count >= limit) { const err = new Error("Rate limit exceeded for organization"); (err as Error & { status?: number }).status = 429; throw err; }
  const { error } = await supabase.from("rate_limit_buckets").update({ request_count: data.request_count + 1 }).eq("id", data.id);
  if (error) throw error;
}
