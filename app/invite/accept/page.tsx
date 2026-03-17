import { Card } from "@/components/ui/card";
import { requireUser } from "@/lib/auth/session";
import { hashInvitationToken } from "@/lib/auth/invitations";
import { createServiceClient } from "@/lib/supabase/server";

type AcceptInvitePageProps = {
  searchParams: Promise<{ token?: string }>;
};

export default async function AcceptInvitePage({ searchParams }: AcceptInvitePageProps) {
  const { token } = await searchParams;

  if (!token) {
    return (
      <main>
        <Card>
          <h1 className="text-2xl font-semibold">Invite token missing</h1>
          <p className="mt-2 text-slate-400">
            Open the full invite link from your email or copied share link.
          </p>
        </Card>
      </main>
    );
  }
  
  const supabase = createServiceClient();
  const tokenHash = hashInvitationToken(token);

  const { data: invite, error } = await supabase
    .from("organization_invitations")
    .select(`
      id,
      org_id,
      email,
      role,
      expires_at,
      accepted_at,
      organizations(name)
    `)
    .eq("token_hash", tokenHash)
    .maybeSingle();

  if (error) {
    return (
      <main>
        <Card>
          <h1 className="text-2xl font-semibold">Could not load invitation</h1>
          <p className="mt-2 text-slate-400">{error.message}</p>
        </Card>
      </main>
    );
  }

  if (!invite) {
    return (
      <main>
        <Card>
          <h1 className="text-2xl font-semibold">Invite not found</h1>
          <p className="mt-2 text-slate-400">It may have expired or already been revoked.</p>
        </Card>
      </main>
    );
  }

  const { user } = await requireUser();

  const expired = new Date(invite.expires_at).getTime() < Date.now();
  const emailMismatch = invite.email.toLowerCase() !== (user.email || "").toLowerCase();

  return (
    <main className="max-w-2xl">
      <Card>
        <h1 className="text-3xl font-semibold">Accept invitation</h1>
        <p className="mt-2 text-slate-400">
          You are signed in as <span className="text-white">{user.email}</span>.
        </p>

        <div className="mt-6 space-y-2 text-slate-300">
          <div>Organisation: {invite.organizations[0]?.name ?? invite.org_id}</div>
          <div>Invited email: {invite.email}</div>
          <div>Role: {invite.role}</div>
          <div>Expires: {new Date(invite.expires_at).toLocaleString()}</div>
        </div>

        {expired ? (
          <p className="mt-4 rounded-2xl border border-rose-900 bg-rose-950/30 px-4 py-3 text-sm text-rose-200">
            This invitation has expired.
          </p>
        ) : null}

        {emailMismatch ? (
          <p className="mt-4 rounded-2xl border border-amber-900 bg-amber-950/30 px-4 py-3 text-sm text-amber-100">
            This invite was created for {invite.email}. Sign in with that email address to accept it.
          </p>
        ) : null}

        {invite.accepted_at ? (
          <p className="mt-4 rounded-2xl border border-emerald-900 bg-emerald-950/30 px-4 py-3 text-sm text-emerald-200">
            This invitation was already accepted.
          </p>
        ) : null}

        {!expired && !emailMismatch && !invite.accepted_at ? (
          <form action="/api/invitations/accept" method="post" className="mt-6">
            <input type="hidden" name="token" value={token} />
            <button className="rounded-2xl bg-sky-500 px-5 py-3 font-medium text-slate-950 hover:bg-sky-400">
              Accept and open workspace
            </button>
          </form>
        ) : null}
      </Card>
    </main>
  );
}