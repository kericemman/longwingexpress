# Phase 4 architecture decisions

12 October 2026.

## Application boundary

Use npm workspaces for frontend, backend and shared. TypeScript spans application layers. One Express HTTP origin serves SSR pages, static frontend assets and versioned API endpoints. Development uses Vite middleware/HMR; production imports a separately built Vite SSR entry. This keeps Vite in the user-selected stack and does not migrate the product to another framework.

Public pages use actual path-based navigation and initial HTML, rather than the prototype's in-memory route selector. Initial serialized data contains only the explicit public page presentation, with script-breaking characters escaped. Metadata is escaped independently. The final CMS repository can replace the current source-backed content resolver without exposing private evidence or draft revisions.

## Typography

User instruction supersedes earlier large headline scales: minimalist Inter, self-hosted; every public/admin heading uses `text-xl md:text-2xl lg:text-3xl`. Shared Heading preserves semantic level and applies one visual contract. Tailwind explicitly scans shared source to emit those classes. Body copy is 16px, with spacing/weight/grouping rather than oversized typography providing hierarchy.

The current homepage is a deliberately restrained foundation, not a final redesign or the complete seven-section source implementation. Supplied logo, approved source excerpts and existing service routes are used; illustrative generated prototype photographs are not imported into production public assets. Final visual refinement and complete content templates remain later deliverables.

## APIs, errors and security

Namespace `/api/v1`. Correlation IDs are generated server-side. Errors use a shared typed envelope with controlled code, public message and request ID; raw request bodies, config values and stack traces are not returned. JSON bodies have a 32KB limit. API responses are noncached, rate-limited and allow only configured CORS origins. No credentials are enabled in CORS before an authentication strategy exists.

Helmet provides baseline headers. Built pages use CSP with same-origin scripts/fonts/styles, per-request nonce for hydration data, and no object embeds. Local production-build preview avoids HTTPS upgrade/HSTS so localhost works. Staging/production require HTTPS public origins. Local/staging add noindex response headers. `/admin` and nested paths return 401/no-store/noindex until real auth exists; no fake role-switcher is carried over.

Body/error handling and direct unknown-route status tests are implemented. This is not a full security audit or a substitute for authentication, CSRF/session policy and per-record authorization in Phase 6.

## Configuration and provider separation

Existing backend `.env` untouched. Host variables win. Explicit `ENV_FILE` selects a private file; staging/production do not automatically load local credentials. `APP_ENV` is local/staging/production, separately from Node's development/production build mode. Production Node mode requires explicit APP_ENV.

Media namespaces must match `longwing/{APP_ENV}`. Separate databases/accounts remain a deployment requirement; credentials alone cannot prove the provider is isolated. Email defaults off. Enabled non-production email requires an exact address allowlist and a key. The policy is tested but no Resend SDK/sending worker is implemented.

MongoDB, Resend and Cloudinary are not contacted by the foundation. Their existing variables are parsed privately, not exposed publicly. Models and connection readiness arrive in Phase 5; provider integration occurs in its specified later phase.

## Publication, cache, search and jobs

Persisted draft/published revisions and access filters will live in the backend content repository. Never let the browser query raw collection records. Public SSR pages currently use revalidation/no-cache; API responses use no-store. Only content-hashed client assets receive immutable long caching; supplied unversioned logo remains short-cached.

Durable MongoDB-backed job records must handle publication schedules, email retry and cache/search invalidation with leases/idempotency. No in-memory production timers or fabricated running workers are created in this phase. Shutdown marks readiness false, stops HTTP acceptance and closes development Vite before exit. Dependency/worker shutdown extends this once those resources exist.

## CI, hosting and operations

Local Git repository initialized; no remote, commit, PR, deployment or account purchase performed. CI definition uses current documented checkout/setup-node actions, read-only repository permissions and Node 22/24 matrix. Local checks use the installed Node 25 runtime; CI has not been executed on GitHub.

Hosting remains undecided. Required capabilities: Node SSR runtime, MongoDB-compatible durable data/leases, HTTPS, private secrets, background workers, logging/alerts and recoverable backups. A static frontend-only hosting deployment cannot satisfy this application architecture without a separate server. Pricing, provider purchase and production credentials remain out of this phase.
