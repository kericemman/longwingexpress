# Working article platform — 13 October 2026

The first real vertical slice is implemented: staff authentication, MongoDB article persistence, separate editor/approver review, and server-rendered published article pages. No external deployment, email delivery or Cloudinary upload occurred.

## Try it

Run `npm run dev:local` from the repository root and open http://localhost:5003/admin. This starts a real MongoDB process, stores durable development data in `.local/mongodb`, and creates separate local editor/approver accounts on first setup. Credentials are in `.local/staff-access.txt`, restricted to the filesystem owner and ignored by Git. These are development accounts, not Charles or other real staff appointments. Sign out before switching roles. Do not run multiple development servers on port 5003.

The user corrected the MongoDB credentials during this phase. The configured connection and indexes now pass verification. The running server uses normal `npm run dev`, connects to the configured MongoDB deployment and uses the separate `longwing_local` development database. Separate development staff accounts were provisioned there with `npm run staff:setup`; access remains in `.local/staff-access.txt`. These are technical development accounts, not production staff appointments. The application never silently falls back to the local database.

For offline development, `npm run dev:local` remains available. Its database is separate and does not automatically migrate into the configured MongoDB deployment. Staff setup intentionally refuses a non-development database. Nonlocal deployments must explicitly set MONGODB_DATABASE; they never inherit a development database name.

## Implemented behavior

- Salted scrypt password hashes; opaque server-side sessions stored by token hash; HTTP-only SameSite Strict cookies; HTTPS-only cookies outside local development; eight-hour expiry, TTL cleanup, session logout, and disabled-account enforcement.
- Exact-origin and session-CSRF checks for writes, login rate limiting, strict server validation, ownership and role authorization.
- Create, save, submit, return with comments, independently approve/publish, withdraw, soft delete and restore as draft. Author cannot approve their own revision, even if their role changes.
- Published edits preserve the approved live snapshot. Review locks editing. Optimistic version checks reject stale writes; database indexes enforce unique slugs. Published URLs remain fixed.
- Revision snapshots and actor IDs accompany transitions in the same atomic article write. Editor listings are restricted to their own articles; approvers can review articles.
- Public APIs expose only live snapshots. Draft/history/staff/session details never enter public article responses or page bootstrap data. Unknown or withdrawn articles return 404.
- Articles are server rendered with title, description, canonical and Open Graph metadata. Plain text bodies are escaped by React. Staff shell contains no private data and is noindex/no-store; authenticated content is fetched separately.
- Responsive dashboard with source brand colours, self-hosted Inter and heading sizes 20/24/30px. Public site design refinement remains separate.

## Validation

`npm run check`: type checking, lint, 18 unit/HTTP tests and client/server/backend builds passed. `npm run test:integration`: a separate actual MongoDB instance verifies login/cookies, CSRF and origin denial, roles/ownership, duplicate slug, review feedback, publication, private draft editing, replacement approval, stale-write conflicts, withdrawal, trash/restore, persistent reads across clients, account disable and logout. Tests never use the supplied Atlas URI. The official MongoDB binary is downloaded on first run.

Browser checks used the real local database: editor creates/revises/submits; approver publishes; public SSR page displays the approved revision; approver withdraws. The disposable local QA article was removed afterward. The public library remains empty for real approved content. `npm run smoke` against the built server passed. Responsive browser checks confirmed Inter, 20/24/30px headings at 375/768/1280px and no horizontal overflow. Screenshots under `qa/` document the test, not company editorial material.

## Remaining release work

This is a working local development milestone, not a production release. Staff MFA, secure staff provisioning/invitations, password recovery and session management, production database permission/backups, scheduled publishing, revision comparisons/restore-as-draft from historical versions, search/sitemaps, integration/load/security hardening and all remaining modules still need implementation. Resend/Cloudinary are not yet connected. No new third-party visual assets were used. Production must not launch until these controls and real staff access are ready.
