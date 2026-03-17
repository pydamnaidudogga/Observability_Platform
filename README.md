# Observa Lite

A submission-oriented 5-day observability platform built with Next.js App Router, Supabase, PostgreSQL RLS, and TypeScript.

## What is included
- Multi-tenant schema with RLS on org-scoped tables
- Real Supabase Auth flow with email/password sign-in and signup
- Org selection plus first-workspace bootstrap
- Members and invitation flow with secure acceptance links
- Batch ingestion API with validation, idempotency, and rate limiting
- Error tracking, session timeline views, latency rollups, alerts, and anomaly job scaffold
- Seed data for review

## Current stack choices
This project is aligned to the current official guidance of using the Next.js App Router, React 19 with Next.js 15, and `supabase-js` v2.

## Important scope note
This is a strong submission-oriented implementation, not a fully production-tested product. It prioritizes:
- ingestion correctness
- tenant isolation
- RLS-backed reads
- auth + membership flow
- realistic dashboards

AI summaries and polished email delivery are intentionally lighter than the ingestion and data model work.

## Setup
1. Install dependencies
```bash
npm install
```

2. Add `.env.local`
```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
INGEST_PEPPER=replace-me
APP_BASE_URL=http://localhost:3000
OPENAI_API_KEY=
```

3. In Supabase SQL editor, run files in order:
- `supabase/sql/001_schema.sql`
- `supabase/sql/002_policies.sql`
- `supabase/sql/003_functions.sql`
- `supabase/sql/004_seed.sql`

4. In Supabase Auth, enable Email auth. For the fastest local demo, disable **Confirm email** in Auth → Providers → Email so password signup returns a session immediately.

5. Start the app
```bash
npm run dev
```

6. If you changed environment files after starting dev, stop the server, delete `.next`, and start again.

## Login flow
- Open `/login`
- Create an account or sign in with email/password
- If this is a brand-new user, `/org-select` lets you bootstrap your first workspace
- Once you have memberships, choose an org and open the dashboard

## Invitations
- Open `/settings/members`
- Owner/admin can generate invite links for teammates
- For this take-home, invites create a secure shareable acceptance link instead of integrating an email provider
- Recipient signs in, opens `/invite/accept?token=...`, and accepts the org membership

## Real vs internal clients
- Dashboard pages: authenticated user client + RLS
- Ingestion API and background jobs: service role / backend context only
- Workspace bootstrap and invite acceptance: secure server route using service role after authenticating the user

## What still needs work for 100+ orgs
- move invite delivery to a real mail provider
- add audit logs for membership/key changes
- add org switcher persistence in user profile instead of cookie only
- add pagination and better live subscriptions
- introduce proper histogram/sketch-based percentile storage
- add worker queue instead of request-triggered processing
