insert into organizations (id, name, slug) values
  ('11111111-1111-1111-1111-111111111111', 'Acme Retail', 'acme-retail'),
  ('22222222-2222-2222-2222-222222222222', 'Orbit API', 'orbit-api'),
  ('33333333-3333-3333-3333-333333333333', 'Northstar Health', 'northstar-health')
on conflict do nothing;
insert into profiles (id, email, full_name) values
  ('bba4651c-da18-46b5-ae38-1e5eef91c937', 'paidam360@gmail.com', 'Acme Owner'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'ops@orbit.test', 'Orbit Ops'),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', 'eng@northstar.test', 'Northstar Engineer')
on conflict do nothing;
insert into organization_memberships (org_id, user_id, role) values
  ('11111111-1111-1111-1111-111111111111', 'bba4651c-da18-46b5-ae38-1e5eef91c937', 'owner'),
  ('22222222-2222-2222-2222-222222222222', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'admin'),
  ('33333333-3333-3333-3333-333333333333', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'engineer')
on conflict do nothing;
insert into api_keys (id, org_id, name, key_prefix, key_hash, created_by_user_id) values
  ('44444444-4444-4444-4444-444444444444', '11111111-1111-1111-1111-111111111111', 'Acme Demo Ingest Key', 'obs_demo', 'replace_after_generating_real_key', 'bba4651c-da18-46b5-ae38-1e5eef91c937')
on conflict do nothing;
insert into issues (id, org_id, fingerprint, title, status, occurrence_count, affected_users, first_seen_at, last_seen_at, last_event_at, last_anomaly_score) values
  ('55555555-5555-5555-5555-555555555555','11111111-1111-1111-1111-111111111111','TypeError::Cannot read properties of undefined (reading name)::at CheckoutButton','TypeError: Cannot read properties of undefined (reading name)','open',18,7,now() - interval '3 hours',now() - interval '5 minutes',now() - interval '5 minutes',3.2)
on conflict do nothing;
insert into raw_events (id, org_id, external_event_id, type, happened_at, session_id, anonymous_id, identified_user_id, received_via_api_key_id, payload) values
  ('66666666-6666-6666-6666-666666666666','11111111-1111-1111-1111-111111111111','err-seed-1','error',now() - interval '5 minutes','sess-demo-1','anon-demo-1','user-42','44444444-4444-4444-4444-444444444444','{"message":"TypeError: Cannot read properties of undefined (reading name)","errorType":"TypeError","stackTrace":"at CheckoutButton (app/checkout.tsx:54:12)\nat renderWithHooks"}'::jsonb),
  ('77777777-7777-7777-7777-777777777777','11111111-1111-1111-1111-111111111111','act-seed-1','activity',now() - interval '7 minutes','sess-demo-1','anon-demo-1',null,'44444444-4444-4444-4444-444444444444','{"name":"page_view","path":"/pricing","properties":{"source":"google"}}'::jsonb),
  ('88888888-8888-8888-8888-888888888888','11111111-1111-1111-1111-111111111111','act-seed-2','activity',now() - interval '6 minutes','sess-demo-1','anon-demo-1','user-42','44444444-4444-4444-4444-444444444444','{"name":"signup_started","path":"/signup","properties":{"plan":"pro"}}'::jsonb),
  ('99999999-9999-9999-9999-999999999999','11111111-1111-1111-1111-111111111111','trace-seed-1','trace',now() - interval '20 minutes','sess-demo-1','anon-demo-1','user-42','44444444-4444-4444-4444-444444444444','{"operation":"POST /checkout","durationMs":1480,"status":"ok","route":"/checkout"}'::jsonb)
on conflict do nothing;
insert into issue_occurrences (id, org_id, issue_id, raw_event_id, happened_at, identified_user_id, anonymous_id, stack_trace, message, error_type) values
  ('aaaa1111-1111-1111-1111-111111111111','11111111-1111-1111-1111-111111111111','55555555-5555-5555-5555-555555555555','66666666-6666-6666-6666-666666666666',now() - interval '5 minutes','user-42','anon-demo-1','at CheckoutButton (app/checkout.tsx:54:12)\nat renderWithHooks','TypeError: Cannot read properties of undefined (reading name)','TypeError')
on conflict do nothing;
insert into sessions (id, org_id, external_session_id, anonymous_id, identified_user_id, started_at, ended_at, event_count) values
  ('bbbb1111-1111-1111-1111-111111111111','11111111-1111-1111-1111-111111111111','sess-demo-1','anon-demo-1','user-42',now() - interval '10 minutes',now() - interval '4 minutes',3)
on conflict do nothing;
insert into session_events (org_id, session_id, raw_event_id, happened_at, event_name, path, properties) values
  ('11111111-1111-1111-1111-111111111111','bbbb1111-1111-1111-1111-111111111111','77777777-7777-7777-7777-777777777777',now() - interval '7 minutes','page_view','/pricing','{"source":"google"}'::jsonb),
  ('11111111-1111-1111-1111-111111111111','bbbb1111-1111-1111-1111-111111111111','88888888-8888-8888-8888-888888888888',now() - interval '6 minutes','signup_started','/signup','{"plan":"pro"}'::jsonb)
on conflict do nothing;
insert into identity_links (org_id, anonymous_id, identified_user_id, linked_at) values ('11111111-1111-1111-1111-111111111111','anon-demo-1','user-42',now() - interval '6 minutes') on conflict do nothing;
insert into traces (org_id, raw_event_id, happened_at, operation, route, duration_ms, status) values ('11111111-1111-1111-1111-111111111111','99999999-9999-9999-9999-999999999999',now() - interval '20 minutes','POST /checkout','/checkout',1480,'ok') on conflict do nothing;
insert into latency_rollups_minute (org_id, metric_minute, operation, sample_count, sum_duration_ms, min_duration_ms, max_duration_ms) values
  ('11111111-1111-1111-1111-111111111111', date_trunc('minute', now() - interval '4 hours'), 'POST /checkout', 15, 6000, 250, 550),
  ('11111111-1111-1111-1111-111111111111', date_trunc('minute', now() - interval '3 hours'), 'POST /checkout', 16, 7200, 280, 640),
  ('11111111-1111-1111-1111-111111111111', date_trunc('minute', now() - interval '2 hours'), 'POST /checkout', 18, 14400, 480, 1150),
  ('11111111-1111-1111-1111-111111111111', date_trunc('minute', now() - interval '1 hours'), 'POST /checkout', 20, 23000, 650, 1800),
  ('11111111-1111-1111-1111-111111111111', date_trunc('minute', now() - interval '20 minutes'), 'POST /checkout', 10, 14800, 900, 2200)
on conflict do nothing;
insert into activity_rollups_minute (org_id, metric_minute, event_name, count_events) values
  ('11111111-1111-1111-1111-111111111111', date_trunc('minute', now() - interval '7 days' + interval '1 hour'), 'page_view', 40),
  ('11111111-1111-1111-1111-111111111111', date_trunc('minute', now() - interval '6 days' + interval '1 hour'), 'page_view', 44),
  ('11111111-1111-1111-1111-111111111111', date_trunc('minute', now() - interval '5 days' + interval '1 hour'), 'page_view', 42),
  ('11111111-1111-1111-1111-111111111111', date_trunc('minute', now() - interval '4 days' + interval '1 hour'), 'page_view', 46),
  ('11111111-1111-1111-1111-111111111111', date_trunc('minute', now() - interval '3 days' + interval '1 hour'), 'page_view', 39),
  ('11111111-1111-1111-1111-111111111111', date_trunc('minute', now() - interval '2 days' + interval '1 hour'), 'page_view', 41),
  ('11111111-1111-1111-1111-111111111111', date_trunc('minute', now() - interval '1 day' + interval '1 hour'), 'page_view', 43),
  ('11111111-1111-1111-1111-111111111111', date_trunc('minute', now() - interval '7 minutes'), 'page_view', 1),
  ('11111111-1111-1111-1111-111111111111', date_trunc('minute', now() - interval '6 minutes'), 'signup_started', 1)
on conflict do nothing;
insert into anomalies (id, org_id, issue_id, kind, title, current_value, baseline_value, deviation_duration_minutes, score, observed_at) values ('cccc1111-1111-1111-1111-111111111111','11111111-1111-1111-1111-111111111111','55555555-5555-5555-5555-555555555555','error_spike','TypeError spike in checkout flow',18,5,15,3.6,now() - interval '2 minutes') on conflict do nothing;
insert into alerts (id, org_id, issue_id, anomaly_id, kind, title, current_value, baseline_value, deviation_duration_minutes, status) values ('dddd1111-1111-1111-1111-111111111111','11111111-1111-1111-1111-111111111111','55555555-5555-5555-5555-555555555555','cccc1111-1111-1111-1111-111111111111','error_spike','TypeError spike in checkout flow',18,5,15,'open') on conflict do nothing;
