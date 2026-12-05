# Phase 4 foundation and development verification

Verified 13 October 2026. Real application foundation is in frontend/, backend/ and shared/. The earlier prototype remains separate.

## Delivered

- npm workspaces, TypeScript, shared Zod contracts and locked dependencies.
- React/Vite/Tailwind SSR plus client hydration through one Express process.
- Actual public route/status/metadata handling, legacy homepage redirect and restricted admin boundary.
- Self-hosted Inter with the user's shared `text-xl md:text-2xl lg:text-3xl` heading contract.
- Local/staging/production config examples, guarded email policy, namespaces, private environment handling and secret-safe errors.
- Header/body-size/rate-limit/CORS boundaries, health endpoints and graceful dev/prod shutdown.
- CI definition, local Git initialization, ignore rules, operational architecture and durable-job contract.

## Dev command fixes

Run `npm run dev` from the project root, frontend/ or backend/. Subfolder scripts delegate to root so Express and Vite start together. The current backend configuration sets PORT=5003, so the dev URL is http://localhost:5003/. Public origin now follows the configured local port unless explicitly set; changing PORT no longer leaves an incorrect canonical origin.

Development pre-bundling explicitly includes React, Phosphor and shared Zod dependencies. CSS is linked in the HTML shell so server-rendered content is styled before hydration; React still owns the application. The browser initially revealed an unstyled dependency-loading state; it was corrected and rechecked. Vite's current WebSocket setting replaces deprecated HMR options. HMR closes before the HTTP server during shutdown to avoid hanging watch restarts.

The backend .env was not edited. Example files are permitted by Git ignore exceptions; real environment files remain ignored.

## Validation evidence

- TypeScript and lint checks passed.
- 15 tests passed, including dev port/origin behavior, staging email constraints, safe serialization, correlated errors, request validation, CORS, readiness and admin restrictions.
- Client/SSR/backend production builds passed.
- Built-server smoke checks passed for public HTML, stylesheet heading classes, metadata, real 404s, admin 401, legacy redirect, asset cache policy and runtime readiness.
- Actual localhost dev browser rendered Inter. Computed H1 sizes: 20px at 375px, 24px at 768px, 30px at 1280px. Document widths equalled each viewport; no horizontal page overflow observed.
- Screenshot: qa/dev-desktop.jpg. Development hydration ran; observed browser messages were Vite/React informational output, not runtime errors.
- GitHub CI is defined but has not executed remotely. Local runtime is Node 25; CI targets Node 22/24.

## Phase boundary

This is a foundation, not completed persistent CRUD or final website design. MongoDB connection/models, authorization, staff accounts, publication repository, durable workers, provider integrations, complete service/homepage content and final design refinement remain their respective later phases. No external hosting, public deployment, live email or Cloudinary upload occurred.

Next: Phase 5 data models and API contracts, followed by authentication/authorization before exposing content mutations. Existing source-backed public shells can later resolve only approved published revisions from the repository.
