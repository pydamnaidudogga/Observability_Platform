import { createServiceClient } from "@/lib/supabase/server";
import { hashApiKey } from "@/lib/auth/api-key";
export async function authenticateIngestKey(header: string | null) {
  if (!header?.startsWith("Bearer ")) { const e = new Error("Missing Bearer API key"); (e as Error & { status?: number }).status = 401; throw e; }
  const rawKey = header.replace("Bearer ", "").trim();
  const keyHash = hashApiKey(rawKey);
  const supabase = createServiceClient();
  const { data, error } = await supabase.from("api_keys").select("id, org_id, name, revoked_at").eq("key_hash", keyHash).maybeSingle();
  if (error) throw error;
  if (!data || data.revoked_at) { const e = new Error("Invalid or revoked API key"); (e as Error & { status?: number }).status = 401; throw e; }
  return { apiKeyId: data.id, orgId: data.org_id, name: data.name };
}
