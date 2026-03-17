import { NextRequest, NextResponse } from "next/server";
import { requireUser, activeOrgCookieName } from "@/lib/auth/session";
import { createServiceClient } from "@/lib/supabase/server";
import { hashInvitationToken } from "@/lib/auth/invitations";

export async function POST(request: NextRequest) {
  const { user } = await requireUser();
  const formData = await request.formData();
  const token = String(formData.get("token") || "").trim();

  if (!token) {
    return NextResponse.redirect(new URL("/login?message=Invite token missing", request.url));
  }

  const tokenHash = hashInvitationToken(token);
  const supabase = createServiceClient();

  const { data: invite, error } = await supabase
    .from("organization_invitations")
    .select("id, org_id, email, role, expires_at, accepted_at")
    .eq("token_hash", tokenHash)
    .maybeSingle();

  if (error || !invite) {
    return NextResponse.redirect(new URL("/login?message=Invite not found", request.url));
  }

  if ((user.email || "").toLowerCase() !== invite.email.toLowerCase()) {
    return NextResponse.redirect(
      new URL("/login?message=Sign in with the invited email address", request.url)
    );
  }

  if (invite.accepted_at) {
    return NextResponse.redirect(
      new URL("/login?message=Invite already accepted", request.url)
    );
  }

  if (new Date(invite.expires_at).getTime() < Date.now()) {
    return NextResponse.redirect(new URL("/login?message=Invite expired", request.url));
  }

  

  const { error: membershipError } = await supabase
    .from("organization_memberships")
    .upsert(
      {
        org_id: invite.org_id,
        user_id: user.id,
        role: invite.role,
      },
      { onConflict: "org_id,user_id" }
    );

  if (membershipError) {
    return NextResponse.redirect(
      new URL(`/login?message=${encodeURIComponent(membershipError.message)}`, request.url)
    );
  }

  const { error: acceptError } = await supabase
    .from("organization_invitations")
    .update({ accepted_at: new Date().toISOString() })
    .eq("id", invite.id);

  if (acceptError) {
    return NextResponse.redirect(
      new URL(`/login?message=${encodeURIComponent(acceptError.message)}`, request.url)
    );
  }

  const response = NextResponse.redirect(new URL("/", request.url));
  response.cookies.set(activeOrgCookieName, invite.org_id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  });

  return response;
}