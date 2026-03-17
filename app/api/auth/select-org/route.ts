import { NextRequest, NextResponse } from "next/server";
import { activeOrgCookieName, getMemberships } from "@/lib/auth/session";

export async function GET(request: NextRequest) {
  const orgId = request.nextUrl.searchParams.get("orgId");
  if (!orgId) return NextResponse.redirect(new URL("/org-select", request.url));

  const memberships = await getMemberships();
  const membership = memberships.find((m: any) => m.org_id === orgId);
  if (!membership) return NextResponse.redirect(new URL("/org-select", request.url));

  const response = NextResponse.redirect(new URL("/", request.url));
  response.cookies.set(activeOrgCookieName, orgId, { httpOnly: true, sameSite: "lax", path: "/" });
  return response;
}
