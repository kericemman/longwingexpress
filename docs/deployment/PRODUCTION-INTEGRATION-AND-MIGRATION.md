# Long Wing production integration and content migration

Status: production deployment details below come from the user-supplied 6 December 2026 handover. This workspace could not independently resolve `longwingexpress.co.ke` from its restricted network, and it did not connect to the production database.

## Production topology and data flow

- The reported live app runs Node 22.23.2 under systemd service `longwing` on loopback port 4300 behind Nginx.
- React SSR, static client assets, and Express `/api/v1` routes are served by the same origin. Browser requests use relative `/api/v1/...` URLs. No production browser API host is hardcoded in the frontend.
- SSR reads approved/published snapshots directly from MongoDB through `PlatformStore`; browser data reads use the same-origin API. There is no static content fallback that should mask a failed API/database read. Public queries filter to published snapshots; private reports have separate access routes.
- Collections already used by the platform are `articles`, `statistics`, `team`, `case-studies`, `reports`, `partners`, `testimonials`, `media`, `report-files`, and `site-settings`. Operational collections include `staff`, `sessions`, `testimonial-invites`, `enquiries`, `email-events`, `subscribers`, and `mailing-jobs`.
- Services, destinations, page copy/SEO descriptions, and service FAQs currently live in `frontend/src/public/content/services.json`, `air-freight.json`, `pages.ts`, service page components, and related public source files. They are not database-managed CMS collections today.
- Production had not received development content through an automated migration in this workspace. An empty production content view is consistent with separate databases even when the app and health endpoints are running.
- One access-control mismatch was fixed: staff role alone no longer implies access to enquiry/customer data. Grants are explicit and are editable by an administrator in the editor management form. New editor accounts default to no enquiry access. Local development setup explicitly grants it to the development admin only.

## Inventory

The read-only inventory command queries MongoDB collections directly; it does not call application startup/index setup and does not change records:

```sh
npm run content:migration -- inventory --target=local > .local/dev-inventory.json
```

Run on the VPS for production inventory:

```sh
cd /var/www/longwing/current
sudo -u longwing env NODE_ENV=production APP_ENV=production npm run content:migration -- inventory --target=production > /var/backups/longwing-content/production-inventory.json
```

The inventory includes discovered collection names, counts, publication/classification counts, and relationship field locations without printing document contents. This workspace's local inventory attempt failed to connect to MongoDB; counts still need to be captured when the configured development database is reachable. The actual production counts also need to be captured on the VPS.

## Export and migration safeguards

The migration utility is compiled JavaScript and runs after `npm prune --omit=dev`.

1. On the development workstation, export only current published snapshots by default. Use `--include-drafts=true` only when the intended draft/review/archived records are approved for transfer. The exporter never includes trashed records.
2. Default export excludes client testimonial records because they contain submitted email and consent data. To include testimonials, select them and explicitly set `--include-testimonial-pii=true` after confirming a lawful business basis. Mailing-list subscribers and queued mail are never exported.
3. Private reports are excluded by default. Include them only with `--include-private-reports=true`; the dry run requires every private reader to map to an active production account with the same email. Staff accounts/passwords and sessions are never copied. Reference IDs are remapped by email where a production account exists.
4. Referenced editorial media and report files must be selected with their CMS records. The transfer step copies only rights-recorded Cloudinary objects to the `longwing/production` namespace, without changing or deleting source assets. It writes a new bundle with the production asset IDs. No asset without evidence of permission can be transferred.
5. Import is insert-only. An exact existing ID/content pair is skipped. An ID or slug collision with different content stops the full preflight before writes. Existing records are never overwritten.
6. Production `apply` requires an interactive exact confirmation, an encrypted backup of each selected target collection, and `CONTENT_MIGRATION_BACKUP_KEY` (32 random bytes encoded as 64 hex characters). The key must be stored in `/etc/longwing/production.env` with root-only access, and retained separately in the organization's approved secret vault for restore.
7. Rollback removes only records listed in the migration manifest whose current content hash still matches the inserted version. Records edited after migration are left intact. The encrypted collection backups provide recovery for broader incidents.

Example commands:

```sh
# On development workstation
npm run content:migration -- export --out=.local/longwing-content.ejson

# Transfer bundle to the VPS over SSH/SCP, then place it outside the release tree,
# owned by longwing with mode 0600. Do not put it in a public web directory.

# On the VPS: create /etc/longwing/migration-source.env with only the source
# Cloudinary variables and MEDIA_NAMESPACE=longwing/local (mode 0600); never put
# MongoDB credentials in this temporary file. Remove it after asset transfer.
npm run content:migration -- transfer-media \
  --bundle=/var/backups/longwing-content/longwing-content.ejson \
  --out=/var/backups/longwing-content/longwing-content-production.ejson \
  --source-media-env=/etc/longwing/migration-source.env \
  --target=production

# Read-only preflight against production. Review every per-collection count.
npm run content:migration -- dry-run \
  --bundle=/var/backups/longwing-content/longwing-content-production.ejson \
  --target=production

# Only after an authorized operator has reviewed the dry run and backup/key setup:
npm run content:migration -- apply \
  --bundle=/var/backups/longwing-content/longwing-content-production.ejson \
  --target=production

# If rollback is required, use the exact backup directory printed by apply.
npm run content:migration -- rollback --target=production \
  --backup-dir=/var/backups/longwing-content/<import-backup-directory>
```

Optional collection and privacy flags:

```sh
npm run content:migration -- export --collections=articles,statistics,team,case-studies,reports,partners,media,report-files,site-settings --out=.local/longwing-content.ejson
npm run content:migration -- export --collections=testimonials,media --include-testimonial-pii=true --out=.local/longwing-testimonials.ejson
npm run content:migration -- export --collections=reports,report-files,media --include-private-reports=true --include-drafts=true --out=.local/longwing-private-reports.ejson
```

## Production staff provisioning

After building and deploying the compiled release, provision one named account at a time:

```sh
cd /var/www/longwing/current
sudo -u longwing env NODE_ENV=production APP_ENV=production npm run staff:setup:production
```

The command reads `/etc/longwing/production.env`, requires `longwing_production` and the unique staff-email index, supports only `admin` or `editor`, hides password entry, rejects duplicate emails, asks for an exact final confirmation, and closes MongoDB/readline resources. Enquiry data access is a separate explicit yes/no grant; it is false by default. `npm run staff:setup` remains the separate development setup.

## Validation and release checklist

Run before the next release:

```sh
npm ci
npm run format:check
npm audit
npm run check
npm run test:security
npm run test:workflow
npm run test:email-senders
npm run test:enquiries
npm run test:ssr
NODE_ENV=production APP_ENV=local PORT=4300 PUBLIC_ORIGIN=http://127.0.0.1:4300 node backend/dist/server.js
npm run smoke
npm prune --omit=dev
```

The workflow suite checks independent editorial approval and private-report reader scope. Enquiry tests use temporary in-memory MongoDB to verify persistence, idempotent retries, queued notifications and production policy enforcement; SSR tests cover privacy availability, statistics and the team profile shell. The SSR smoke check tests homepage/service rendering, canonical and legacy routes, admin noindex/no-store behavior, public library privacy filters, and readiness/live endpoints. All test commands are isolated from the production database. Test production CRUD only with a dedicated staging database or an explicitly isolated production test record approved for that purpose.

After deploy, check from the VPS and from an external browser:

```sh
curl --fail --silent --show-error https://longwingexpress.co.ke/api/v1/health/live
curl --fail --silent --show-error https://longwingexpress.co.ke/api/v1/health/ready
curl --fail --silent --show-error https://longwingexpress.co.ke/api/v1/articles
curl --fail --silent --show-error https://longwingexpress.co.ke/api/v1/statistics
curl --fail --silent --show-error https://longwingexpress.co.ke/api/v1/partners
curl --fail --silent --show-error https://longwingexpress.co.ke/api/v1/testimonials
```

Then inspect homepage, About, each service, article/detail, reports and team pages; verify an approved dashboard update appears in SSR and browser content; verify private reports/media remain inaccessible to ungranted accounts; verify an editor submission remains unpublished until an independent approver publishes it. Keep enquiry intake and Resend delivery/worker disabled until their separate policy and recipient approvals are configured.

## Current validation limits and rollback

- Production URL, service details, ports, and database names above reflect the handover provided by the user. This workspace could not independently resolve the production domain due restricted DNS/network access.
- The local database inventory command currently fails to connect and does not log the URI. No production MongoDB connection, content import, staff provisioning, deployment, enquiry, or email operation was performed.
- At the time of this change, typecheck/lint/build passed. The security test's local HTTP bind and public SSR smoke need to run on a host that permits loopback sockets. `npm audit` requires registry access. The production-prune compatibility command was run in dry-run mode; the compiled migration help command runs directly under Node without `tsx`/`esbuild`.
- To roll back an application release, atomically point `/var/www/longwing/current` to the previous release and restart `longwing`. The content migration rollback command above is separate and only removes untouched documents inserted by that import; do not restore a full collection backup over newer production changes.
