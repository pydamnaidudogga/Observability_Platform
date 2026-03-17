alter table organizations enable row level security;
alter table profiles enable row level security;
alter table organization_memberships enable row level security;
alter table organization_invitations enable row level security;
alter table api_keys enable row level security;
alter table rate_limit_buckets enable row level security;
alter table raw_events enable row level security;
alter table issues enable row level security;
alter table issue_occurrences enable row level security;
alter table sessions enable row level security;
alter table session_events enable row level security;
alter table identity_links enable row level security;
alter table traces enable row level security;
alter table latency_rollups_minute enable row level security;
alter table activity_rollups_minute enable row level security;
alter table anomalies enable row level security;
alter table alerts enable row level security;
alter table dashboards enable row level security;
alter table dashboard_widgets enable row level security;

create or replace function public.is_org_member(target_org_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.organization_memberships om
    where om.org_id = target_org_id
      and om.user_id = auth.uid()
  );
$$;

create or replace function public.has_org_role(target_org_id uuid, allowed_roles app_role[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.organization_memberships om
    where om.org_id = target_org_id
      and om.user_id = auth.uid()
      and om.role = any(allowed_roles)
  );
$$;

grant execute on function public.is_org_member(uuid) to authenticated;
grant execute on function public.has_org_role(uuid, app_role[]) to authenticated;

create policy "org members can view organizations"
on organizations for select
to authenticated
using (public.is_org_member(id));

create policy "authenticated users can create organizations"
on organizations for insert
to authenticated
with check (true);

create policy "org owners and admins can update organizations"
on organizations for update
to authenticated
using (public.has_org_role(id, array['owner','admin']::app_role[]))
with check (public.has_org_role(id, array['owner','admin']::app_role[]));

create policy "users can view profiles in their orgs"
on profiles for select
to authenticated
using (
  id = auth.uid()
  or exists (
    select 1
    from public.organization_memberships om
    where om.user_id = profiles.id
      and public.is_org_member(om.org_id)
  )
);

create policy "users can create own profile"
on profiles for insert
to authenticated
with check (id = auth.uid());

create policy "users can update own profile"
on profiles for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid());

create policy "org members can view memberships"
on organization_memberships for select
to authenticated
using (public.is_org_member(org_id));

create policy "org admins can manage memberships"
on organization_memberships for all
to authenticated
using (public.has_org_role(org_id, array['owner','admin']::app_role[]))
with check (public.has_org_role(org_id, array['owner','admin']::app_role[]));

create policy "org members can view invitations"
on organization_invitations for select
to authenticated
using (public.is_org_member(org_id));

create policy "org admins can manage invitations"
on organization_invitations for all
to authenticated
using (public.has_org_role(org_id, array['owner','admin']::app_role[]))
with check (public.has_org_role(org_id, array['owner','admin']::app_role[]));

create policy "org members can view api keys"
on api_keys for select
to authenticated
using (public.is_org_member(org_id));

create policy "org admins can manage api keys"
on api_keys for all
to authenticated
using (public.has_org_role(org_id, array['owner','admin']::app_role[]))
with check (public.has_org_role(org_id, array['owner','admin']::app_role[]));

create policy "org members can view rate limit buckets"
on rate_limit_buckets for select
to authenticated
using (public.is_org_member(org_id));

create policy "org members can view raw events"
on raw_events for select
to authenticated
using (public.is_org_member(org_id));

create policy "org members can view issues"
on issues for select
to authenticated
using (public.is_org_member(org_id));

create policy "org engineers can update issues"
on issues for update
to authenticated
using (public.has_org_role(org_id, array['owner','admin','engineer']::app_role[]))
with check (public.has_org_role(org_id, array['owner','admin','engineer']::app_role[]));

create policy "org members can view issue occurrences"
on issue_occurrences for select
to authenticated
using (public.is_org_member(org_id));

create policy "org members can view sessions"
on sessions for select
to authenticated
using (public.is_org_member(org_id));

create policy "org members can view session events"
on session_events for select
to authenticated
using (public.is_org_member(org_id));

create policy "org members can view identity links"
on identity_links for select
to authenticated
using (public.is_org_member(org_id));

create policy "org members can view traces"
on traces for select
to authenticated
using (public.is_org_member(org_id));

create policy "org members can view latency rollups"
on latency_rollups_minute for select
to authenticated
using (public.is_org_member(org_id));

create policy "org members can view activity rollups"
on activity_rollups_minute for select
to authenticated
using (public.is_org_member(org_id));

create policy "org members can view anomalies"
on anomalies for select
to authenticated
using (public.is_org_member(org_id));

create policy "org members can view alerts"
on alerts for select
to authenticated
using (public.is_org_member(org_id));

create policy "org members can view dashboards"
on dashboards for select
to authenticated
using (public.is_org_member(org_id));

create policy "org members can manage dashboards"
on dashboards for all
to authenticated
using (public.is_org_member(org_id))
with check (public.is_org_member(org_id));

create policy "org members can view widgets"
on dashboard_widgets for select
to authenticated
using (public.is_org_member(org_id));

create policy "org members can manage widgets"
on dashboard_widgets for all
to authenticated
using (public.is_org_member(org_id))
with check (public.is_org_member(org_id));
