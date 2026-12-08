# Long Wing Express platform

Production application: MERN architecture with a React, Vite and Tailwind CSS frontend; an Express/Node API; and MongoDB persistence, with shared TypeScript contracts. Resend handles email and Cloudinary handles media optimization. The earlier `prototype/` is a separate design reference, not the production application.

## Local setup

Use Node 22.13+ (CI targets current Node 22 and 24). From the repository root:

```sh
npm ci
npm run dev
```

Open the address printed by the dev server. Its port follows `PORT` in the backend environment (currently 5003 locally); `localhost` and `127.0.0.1` both address your machine. You can also run `npm run dev` from `frontend/` or `backend/`; those scripts delegate to the same combined server. Set `PORT=5173 npm run dev` to explicitly choose another available port.

The existing `backend/.env` is preserved. Existing environment variables take precedence. To use another file, set `ENV_FILE` explicitly. Example local/staging/production files are in `backend/`; copy only to a private ignored file. Browser-side variables must use the `PUBLIC_` prefix and contain no secrets.

## Build and verification

```sh
npm run check
npm run format:check
 npm run test:security
 npm run test:workflow
npm run test:email-senders
 npm run test:enquiries
 npm run test:ssr
NODE_ENV=production APP_ENV=local PORT=4300 PUBLIC_ORIGIN=http://127.0.0.1:4300 npm start
npm run smoke
```

Run the smoke command in another terminal while the built server is running. It performs read-only requests against public SSR, admin restrictions, health endpoints and library privacy filters. The same Express process hosts public SSR, client assets and `/api/v1`. The production frontend entry is `frontend/dist/server/entry-server.js`; backend runtime is `backend/dist/server.js`.

The workflow tests check independent editorial approval and private-report reader scope. The enquiry tests use temporary in-memory MongoDB to verify intake persistence, idempotent retries, queued notifications and production policy enforcement. SSR tests cover privacy availability, the real statistic values and the team profile shell. These tests do not use a production or persistent local database.

Health endpoints: `/api/v1/health/live` reports process health; `/api/v1/health/ready` requires the application runtime and MongoDB connection. Readiness does not validate Resend, email jobs or Cloudinary operations. Behind one reverse proxy, set `TRUST_PROXY_HOPS=1` and bind the app to `127.0.0.1`; the default is `0`.

## Structure

- `frontend/`: real public SSR and client hydration, shared heading component, self-hosted Inter, and source-backed page shells.
- `backend/`: environment policy, security/error middleware, HTTP API boundary, SSR hosting, shutdown and integration policy.
- `shared/`: typed validation and presentation contracts used by both applications.
- `scripts/smoke.ts`: production HTML/status/asset smoke checks.
- `.github/workflows/ci.yml`: install, formatting, typing, lint, tests, build and production smoke on Node 22/24.
- `docs/`: phase specifications and evidence. Internal source files never enter frontend delivery.

## Current scope

Implemented: real MongoDB staff authentication, independent editorial approvals and CRUD for articles, statistics, team members, case studies and reports; Tiptap editing; rights-recorded authenticated Cloudinary images/PDFs; public SSR libraries/metadata and private report reader grants.

Pending release work: final public design/content, production enquiry policy/delivery/webhook configuration, production onboarding/MFA, monitoring, media retention, backups and deployment. Collections contain no fabricated company records. The quote action currently provides direct cargo contact.

All headings use `text-xl md:text-2xl lg:text-3xl` (20/24/30px at standard Tailwind breakpoints); semantic levels stay H1/H2/H3. Inter replaces the prototype's font pairing. Future admin screens must use the same heading component.

Staging and production must use separate MongoDB databases, provider credentials and media namespaces. Email is disabled by default; non-production enabled email requires an exact recipient allowlist. Host-managed staging/production secrets are not loaded from the local `.env` unless an explicit `ENV_FILE` is set. Never commit real credentials.

## Working articles and staff dashboard

Run `npm run dev:local` for the complete local platform with persistent real MongoDB at http://localhost:5003/admin. Stop any existing server on port 5003 first. Local editor/approver credentials are in `.local/staff-access.txt`; the database and access file are excluded from Git. `backend/.env` is unchanged. Normal `npm run dev` uses the corrected, verified MongoDB connection in `backend/.env` and the separate `longwing_local` development database. `npm run staff:setup` provisions development accounts there; production staff onboarding remains separate. See [article handover](docs/phase-5/HANDOVER.md).

The current checkout does not include the earlier MongoDB integration harness; only the production `test:security` suite is currently available. Do not interpret historical phase validation notes as tests runnable from this snapshot.

## Rich text, administrator and statistics

Articles use Tiptap; statistics CRUD is at http://localhost:5003/admin/statistics. The development administrator is `admin@longwing.local`; its generated password is in `.local/staff-access.txt`. A separate approver still publishes revisions. `npm run staff:setup` is idempotent and preserves existing credentials. Private image uploads use the configured Cloudinary account and retain rights evidence; see [Phase 6 handover](docs/phase-6/HANDOVER.md).

The local development launcher disables email delivery if an explicit test-recipient allowlist is missing, while preserving backend/.env. The selected sender is `no-reply@longwingexpress.co.ke`; sender setup does not authorize sending or substitute for a test recipient.

## Team, case studies and reports

Use `/admin/team`, `/admin/case-studies` and `/admin/reports`. Public libraries expose only approved snapshots. Private reports use explicit readers and appear in the reports workspace. The specific publishing approver retains per-record editorial oversight; broad admin status does not expose private reports. PDF/image delivery goes through server access checks.

See [Phase 7 handover](docs/phase-7/HANDOVER.md) for report classification and historical verification notes; those phase-specific test commands are not present in the current checkout.

## Dashboard and enquiry workflow

Open `/admin/dashboard` for the sidebar and real overview. Titles/names/labels generate slugs automatically; published URLs stay stable. Public freight/service/contact forms persist enquiries and email jobs together. `/admin/enquiries` requires the separate handler grant; the development admin has it.

The email worker can be run explicitly with `npm run email:work`; default local delivery and worker remain disabled. Confirmed local sender/routing/test-recipient preferences are in ignored `.local/enquiry-settings.json`; backend/.env is unchanged. See [Phase 8 handover](docs/phase-8/HANDOVER.md) for policy/configuration and remaining launch work.

## Dashboard reference and SEO

The dashboard now uses a dark sidebar, compact top bar and separated authoring/publication panels. `/sitemap.xml` indexes static pages and only approved public content; `/robots.txt` blocks development/staging indexing. Public SSR supplies safe structured metadata and breadcrumbs. See [Phase 9 handover](docs/phase-9/HANDOVER.md).

## Public search

`/search` finds live public articles, case studies, reports and team profiles with content filters and pagination. Drafts and internal reports are excluded. See [Phase 10 handover](docs/phase-10/HANDOVER.md); its phase-specific search test command is not present in the current checkout.

## Manage editors

Open `/admin/profile` and sign in as an administrator to add editors, edit names/emails and disable/reactivate accounts. Share initial passwords privately. Account updates revoke sessions. Production invitations/recovery/MFA remain pending.

## VPS deployment preparation

The domain-specific, not-yet-deployed VPS runbook is [`docs/deployment/VPS-LONGWINGEXPRESS-CO-KE.md`](docs/deployment/VPS-LONGWINGEXPRESS-CO-KE.md). It includes a loopback-bound systemd service and Nginx/TLS configuration for `longwingexpress.co.ke`. DNS, VPS provisioning, secrets and production onboarding still require their respective owners.

Reports support PDF/DOCX uploads up to 25 MB, or permanent public HTTPS links. Private reports use uploads. DOCX excludes macros/embedded files and external relationships; external links remain under the remote host’s access controls.

# longwingexpress
