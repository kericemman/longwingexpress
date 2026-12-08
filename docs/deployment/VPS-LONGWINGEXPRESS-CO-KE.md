# Long Wing Express VPS deployment and operations

The user reports that the MERN application is live on a Hostinger VPS at `https://longwingexpress.co.ke`, using Node 22.23.2, systemd service `longwing`, loopback port 4300, release path `/var/www/longwing/current`, environment `/etc/longwing/production.env`, and MongoDB database `longwing_production`. This workspace cannot independently verify the host because external DNS/network access is unavailable. The steps below document the expected production setup and release operations; they do not change the live host or database.

## Deployment shape

- Nginx terminates HTTPS on ports 80/443 and proxies to Node on `127.0.0.1:4300`.
- A systemd service runs the compiled Express server as the unprivileged `longwing` user.
- MongoDB is an independently managed production database; do not reuse `longwing_local`, staging, or development credentials.
- The same Node process serves public SSR pages, built frontend assets, and `/api/v1`.
- Resend delivery and enquiry intake remain disabled until their launch prerequisites are approved and configured.

## DNS and host prerequisites

1. At the domain DNS provider, point the apex `longwingexpress.co.ke` A record to the VPS IPv4 address. Add an AAAA record only if IPv6 is configured on the VPS. If `www.longwingexpress.co.ke` should redirect, add its DNS record and include it in the TLS certificate and Nginx `server_name`; it is not included by default.
2. Allow inbound SSH from trusted administrator IPs and HTTP/HTTPS (80/443). Keep 4300 private; the app binds to loopback. Restrict MongoDB to the VPS or a private network.
3. Install supported Node.js 22 LTS, npm, Nginx and Certbot from their official repositories. Apply operating-system security updates and enable a host firewall.
4. Create a dedicated Linux `longwing` service account with no interactive login and `/var/www/longwing` release directories. Keep application files owned by root or the deploy account and readable by `longwing`.
5. Create the production MongoDB database/user and network access rule. Use TLS and least-privilege database permissions. Configure automated encrypted backups and test a restore before launch.

## Build and release

Build from a clean checkout in CI or a release workspace. Do not copy local `.env`, `.local`, MongoDB files, test credentials, logs, or `node_modules` from a developer machine.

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
npm prune --omit=dev
```

Deploy the resulting release directory including root/workspace manifests, `node_modules` after pruning, `shared/dist`, `backend/dist`, `frontend/dist`, and runtime package metadata. Do not run the Vite development server in production. Keep at least one prior release for rollback; switch a `current` symlink atomically after the new release is built and inspected.

## Production environment

Create `/etc/longwing/production.env` outside the release tree, set ownership to `root:longwing`, and permissions to `0640` (or stricter if the service account can read it). Use the field names in [`backend/.env.production.example`](../../backend/.env.production.example). Do not commit or paste secret values into source, issue logs, or deployment output.

Required settings:

- `NODE_ENV=production`, `APP_ENV=production`
- `HOST=127.0.0.1`, `PORT=4300`, `TRUST_PROXY_HOPS=1`
- `PUBLIC_ORIGIN=https://longwingexpress.co.ke`
- `MONGODB_URI` and `MONGODB_DATABASE=longwing_production`
- `MEDIA_NAMESPACE=longwing/production`
- Production Cloudinary credentials, with the correct production account/folder
- `EMAIL_DELIVERY_ENABLED=false` and `EMAIL_WORKER_ENABLED=false` until Resend setup and the recipient/policy are approved
- `ENQUIRY_POLICY_APPROVED=false` until the actual retention period and published privacy notice are approved

The production example file intentionally contains blank secrets and disabled delivery. Its example retention value is not an approval to retain production enquiries for that period. Before enabling enquiries, approve a retention duration and notice version and update both explicitly. Verify the sender domain in Resend, configure SPF/DKIM and DMARC, then use a separately approved production recipient. The confirmed local test recipient is not a production recipient approval.

## Nginx and TLS

1. Create `/var/www/letsencrypt` and first install a temporary HTTP-only server block for `longwingexpress.co.ke` with the ACME challenge location from [`deploy/nginx/longwingexpress.co.ke.conf`](../../deploy/nginx/longwingexpress.co.ke.conf).
2. After DNS resolves to the VPS, issue the certificate with Certbot’s webroot method for `longwingexpress.co.ke`. If `www` is configured, request both names.
3. Install the supplied Nginx file (adjust it to include the optional `www` name only if its DNS and certificate are ready), run `nginx -t`, and reload Nginx. Confirm renewals with `certbot renew --dry-run`.
4. Keep the Nginx proxy at one trusted hop and the Node port unreachable from the public network. `TRUST_PROXY_HOPS=1` makes request IP/rate limiting resolve through this single proxy.

## systemd and health

Install [`deploy/systemd/longwing.service`](../../deploy/systemd/longwing.service) at `/etc/systemd/system/longwing.service`, verify the executable path (`command -v node`), and create the protected environment file. Then run `systemctl daemon-reload`, enable and start `longwing`, and check `systemctl status longwing` and `journalctl -u longwing`.

- `/api/v1/health/live` indicates the process responds.
- `/api/v1/health/ready` returns 200 only after SSR is ready and MongoDB has connected; it remains 503 during a database outage. The server retries an initial failed database connection every 10 seconds.
- These checks do not verify email delivery, Cloudinary uploads, backups, or enquiry policy. Monitor those separately without logging secrets or customer content.

## Production operations and remaining launch controls

- Confirm DNS, TLS issuance/renewal and external reachability for the canonical domain.
- Confirm MongoDB backups and a restore, rate limiting through Nginx, monitoring/alerts, log rotation and incident contacts.
- Approve enquiry retention and notice; test public form persistence, notification delivery and webhook verification with approved production recipients.
- Set up production staff accounts and access grants securely. Current admin/editor development accounts are not production identities, and enforced MFA is still outstanding.
- Validate production Cloudinary uploads, private-media authorization and lifecycle/retention controls.
- Complete the production SSR smoke checks, privacy review of public content, accessibility/mobile QA, and a rollback rehearsal.

No deployment, DNS update, provider credential configuration, production staff account creation, database migration or production email operation was performed during this preparation.
