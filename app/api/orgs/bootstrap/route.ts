import { NextRequest, NextResponse } from "next/server";
import { requireUser, activeOrgCookieName } from "@/lib/auth/session";
import { createServiceClient } from "@/lib/supabase/server";

function slugify(input: string) {
  return input.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 40) || `org-${Date.now()}`;
}

export async function POST(request: NextRequest) {
  const { user } = await requireUser();
  const formData = await request.formData();
  const name = String(formData.get("name") || "").trim();
  if (!name) return NextResponse.redirect(new URL("/org-select?error=Workspace name is required", request.url));

  const supabase = createServiceClient();
  const slugBase = slugify(name);
  const slug = `${slugBase}-${Math.random().toString(36).slice(2, 6)}`;

  const { data: org, error: orgError } = await supabase.from("organizations").insert({ name, slug }).select("id").single();
  if (orgError || !org) {
    return NextResponse.redirect(new URL(`/org-select?error=${encodeURIComponent(orgError?.message || "Could not create workspace")}`, request.url));
  }

  const { error: memberError } = await supabase.from("organization_memberships").insert({
    org_id: org.id,
    user_id: user.id,
    role: "owner",
  });

  if (memberError) {
    await supabase.from("organizations").delete().eq("id", org.id);
    return NextResponse.redirect(new URL(`/org-select?error=${encodeURIComponent(memberError.message)}`, request.url));
  }

  const response = NextResponse.redirect(new URL("/", request.url));
  response.cookies.set(activeOrgCookieName, org.id, { httpOnly: true, sameSite: "lax", path: "/" });
  return response;
}
