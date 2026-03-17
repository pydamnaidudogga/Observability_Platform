import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createUserServerClient } from "@/lib/supabase/server";

const ACTIVE_ORG_COOKIE = "observa_active_org";

export async function requireUser() {
  const supabase = await createUserServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { user, supabase };
}

export async function getMemberships() {
  const { user, supabase } = await requireUser();
  const { data, error } = await supabase
    .from("organization_memberships")
    .select("id, role, org_id, organizations(id, name, slug)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function requireActiveOrgId() {
  const cookieStore = await cookies();
  const activeOrgId = cookieStore.get(ACTIVE_ORG_COOKIE)?.value;
  const memberships = await getMemberships();
  if (memberships.length === 0) redirect("/org-select");
  const hasActive = activeOrgId && memberships.some((m: any) => m.org_id === activeOrgId);
  if (!hasActive) {
    redirect("/org-select");
  }
  const active:any = memberships.find((m: any) => m.org_id === activeOrgId)!;
  return { orgId: active.org_id, org: active.organizations, role: active.role };
}

export const activeOrgCookieName = ACTIVE_ORG_COOKIE;
