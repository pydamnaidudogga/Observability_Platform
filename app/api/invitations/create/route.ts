import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/session";
import { createInvitationToken } from "@/lib/auth/invitations";
import { serverEnv } from "@/lib/env/server";

export async function POST(request: NextRequest) {
  const { user, supabase } = await requireUser();
  const formData = await request.formData();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const role = String(formData.get("role") || "viewer");
  const orgId = String(formData.get("orgId") || "");

  if (!email || !orgId) return NextResponse.redirect(new URL("/settings/members", request.url));

  const { raw, hash } = createInvitationToken();
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString();

  const { error } = await supabase.from("organization_invitations").insert({
    org_id: orgId,
    email,
    role,
    token_hash: hash,
    invited_by_user_id: user.id,
    expires_at: expiresAt,
  });

  const redirectUrl = new URL("/settings/members", request.url);
  if (error) {
    console.log(error,'error creating invitation');
    redirectUrl.searchParams.set("error", error.message);
    return NextResponse.redirect(redirectUrl);
  }

  redirectUrl.searchParams.set("invite_link", `${serverEnv.appBaseUrl}/invite/accept?token=${raw}`);
  console.log(redirectUrl,'invitation created successfully');
  const inviteUrl = `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/invite/accept?token=${raw}`;
  return NextResponse.redirect(inviteUrl);
}
