import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/state";
import { Nav } from "@/components/nav";
import { requireActiveOrgId, requireUser } from "@/lib/auth/session";

export default async function MembersPage({
  searchParams,
}: {
  searchParams: Promise<{ invite_link?: string; error?: string }>;
}) {
  const params = await searchParams;
  const { orgId, org, role } = await requireActiveOrgId();
  const { supabase } = await requireUser();

  const canManageMembers = role === "owner" || role === "admin";

  const [{ data: members }, { data: invites }] = await Promise.all([
    supabase
      .from("organization_memberships")
      .select("id, role, created_at, profiles(id, email, full_name)")
      .eq("org_id", orgId)
      .order("created_at", { ascending: true }),

    supabase
      .from("organization_invitations")
      .select("id, email, role, expires_at, accepted_at, created_at")
      .eq("org_id", orgId)
      .is("accepted_at", null)
      .order("created_at", { ascending: false }),
  ]);

  return (
    <main>
      <h1 className="text-3xl font-semibold">Members</h1>
      <p className="mt-2 text-slate-400">
        Manage access for <span className="text-white">{org && org.name}</span>.
      </p>
      <Nav />

      {canManageMembers && params.error ? (
        <p className="mb-4 rounded-2xl border border-rose-900 bg-rose-950/30 px-4 py-3 text-sm text-rose-200">
          {params.error}
        </p>
      ) : null}

      {canManageMembers && params.invite_link ? (
        <Card className="mb-6 border-emerald-900 bg-emerald-950/20">
          <h2 className="text-xl font-semibold">Invite link created</h2>
          <p className="mt-2 break-all text-sm text-slate-300">{params.invite_link}</p>
          <p className="mt-2 text-xs text-slate-500">
            Copy this link and send it to the invited teammate.
          </p>
        </Card>
      ) : null}

      {canManageMembers ? (
        <Card>
          <h2 className="text-xl font-semibold">Invite a member</h2>
          <form action="/api/invitations/create" method="post" className="mt-4 grid gap-4 md:grid-cols-3">
            <input type="hidden" name="orgId" value={orgId} />
            <label className="block">
              <span className="mb-2 block text-sm text-slate-300">Email</span>
              <input
                name="email"
                type="email"
                required
                className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-sky-600"
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm text-slate-300">Role</span>
              <select
                name="role"
                className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-sky-600"
              >
                <option value="viewer">viewer</option>
                <option value="analyst">analyst</option>
                <option value="engineer">engineer</option>
                <option value="admin">admin</option>
              </select>
            </label>
            <div className="flex items-end">
              <button className="w-full rounded-2xl bg-sky-500 px-4 py-3 font-medium text-slate-950 hover:bg-sky-400">
                Create invite
              </button>
            </div>
          </form>
          <p className="mt-3 text-sm text-slate-400">
            For this take-home, invites generate a shareable acceptance link instead of integrating a full email delivery provider.
          </p>
        </Card>
      ) : null}

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="text-xl font-semibold">Current members</h2>
          <div className="mt-4 space-y-3">
            {(members ?? []).map((member: any) => (
              <div key={member.id} className="rounded-2xl border border-slate-800 p-4">
                <div className="font-medium">
                  {member.profiles?.full_name || member.profiles?.email || member.profiles?.id}
                </div>
                <div className="mt-1 text-sm text-slate-400">{member.profiles?.email}</div>
                <div className="mt-1 text-sm text-slate-400">Role: {member.role}</div>
              </div>
            ))}
          </div>
        </Card>

        {canManageMembers ? (
          <Card>
            <h2 className="text-xl font-semibold">Pending invitations</h2>
            {(invites ?? []).length === 0 ? (
              <EmptyState
                title="No pending invites"
                body="Create an invitation above to generate an accept link for another teammate."
              />
            ) : (
              <div className="mt-4 space-y-3">
                {(invites ?? []).map((invite: any) => (
                  <div key={invite.id} className="rounded-2xl border border-slate-800 p-4">
                    <div className="font-medium">{invite.email}</div>
                    <div className="mt-1 text-sm text-slate-400">Role: {invite.role}</div>
                    <div className="mt-1 text-sm text-slate-400">
                      Expires: {new Date(invite.expires_at).toLocaleString()}
                    </div>
                    <div className="mt-3 text-xs text-slate-500">
                      Accepted: {invite.accepted_at ? new Date(invite.accepted_at).toLocaleString() : "Not yet"}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        ) : (
          <Card>
            <h2 className="text-xl font-semibold">Access level</h2>
            <EmptyState
              title="Viewer access"
              body="You can see current workspace members, but only owners and admins can invite new teammates."
            />
          </Card>
        )}
      </div>
    </main>
  );
}