import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from 'node:http';
import test, { after, before } from 'node:test';
import { Router } from 'express';
import { parseEnv } from '../src/config/env.js';
import { createApp, errorHandler } from '../src/http/app.js';
import { canHandleEnquiries, publicStaff } from '../src/platform/auth.js';

const origin = 'https://longwingexpress.co.ke';
const env = () =>
  parseEnv({
    NODE_ENV: 'production',
    APP_ENV: 'production',
    HOST: '127.0.0.1',
    TRUST_PROXY_HOPS: '1',
    PORT: '4300',
    PUBLIC_ORIGIN: origin,
    MEDIA_NAMESPACE: 'longwing/production',
  });

const server = createServer();
let baseUrl: string;
let app: ReturnType<typeof createApp>;

before(async () => {
  const router = Router();
  router.get('/failure', (_req, _res, next) => next(new Error('private implementation detail')));
  app = createApp(env(), router);
  app.locals.renderReady = true;
  app.locals.platformEnabled = false;
  app.use(errorHandler);
  server.on('request', app);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address();
  assert.ok(address && typeof address === 'object');
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  server.close();
  await once(server, 'close');
});

test('production config requires an explicit secure canonical origin and matching media namespace', () => {
  assert.throws(
    () => parseEnv({ NODE_ENV: 'production', PUBLIC_ORIGIN: 'http://longwingexpress.co.ke' }),
    /explicit APP_ENV/u,
  );
  assert.equal(env().TRUST_PROXY_HOPS, 1);
  assert.throws(
    () =>
      parseEnv({
        NODE_ENV: 'production',
        APP_ENV: 'production',
        PUBLIC_ORIGIN: origin,
        MEDIA_NAMESPACE: 'longwing/production',
        TRUST_PROXY_HOPS: '6',
      }),
    /Invalid environment fields: TRUST_PROXY_HOPS/u,
  );
  assert.throws(
    () =>
      parseEnv({
        NODE_ENV: 'production',
        APP_ENV: 'production',
        PUBLIC_ORIGIN: 'http://longwingexpress.co.ke',
        MEDIA_NAMESPACE: 'longwing/production',
      }),
    /HTTPS public origin/u,
  );
  assert.throws(
    () =>
      parseEnv({
        NODE_ENV: 'production',
        APP_ENV: 'production',
        PUBLIC_ORIGIN: origin,
        MEDIA_NAMESPACE: 'longwing/staging',
      }),
    /MEDIA_NAMESPACE/u,
  );
});

test('production enquiry intake cannot be enabled without an approved notice and explicit retention', () => {
  assert.throws(
    () =>
      parseEnv({
        NODE_ENV: 'production',
        APP_ENV: 'production',
        PUBLIC_ORIGIN: origin,
        MEDIA_NAMESPACE: 'longwing/production',
        ENQUIRY_POLICY_APPROVED: 'true',
      }),
    /explicit retention and an approved privacy notice/u,
  );
});

test('production responses use security headers, request IDs and non-cacheable API responses', async () => {
  const response = await fetch(`${baseUrl}/api/v1/health/live`);
  const csp = response.headers.get('content-security-policy') ?? '';
  assert.equal(response.status, 200);
  assert.ok(response.headers.get('x-request-id'));
  assert.match(csp, /nonce-/u);
  assert.match(csp, /object-src 'none'/u);
  assert.match(response.headers.get('strict-transport-security') ?? '', /max-age=/u);
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(response.headers.get('cache-control'), 'no-store');
});

test('readiness stays unavailable until MongoDB is connected', async () => {
  const offline = await fetch(`${baseUrl}/api/v1/health/ready`);
  assert.equal(offline.status, 503);
  assert.equal(healthBodyScope(await offline.json()), 'application-readiness');

  app.locals.platformEnabled = true;
  const online = await fetch(`${baseUrl}/api/v1/health/ready`);
  assert.equal(online.status, 200);
  assert.equal(healthBodyScope(await online.json()), 'application-readiness');
});

test('CORS only allows the configured exact site origin', async () => {
  const allowed = await fetch(`${baseUrl}/api/v1/health/live`, {
    headers: { Origin: origin },
  });
  assert.equal(allowed.headers.get('access-control-allow-origin'), origin);

  const hostile = await fetch(`${baseUrl}/api/v1/health/live`, {
    headers: { Origin: 'https://attacker.example' },
  });
  assert.equal(hostile.headers.get('access-control-allow-origin'), null);
});

test('unexpected server errors do not expose internal exception text', async () => {
  const response = await fetch(`${baseUrl}/api/v1/failure`);
  const body = await response.text();
  assert.equal(response.status, 500);
  assert.doesNotMatch(body, /private implementation detail/u);
  assert.match(body, /INTERNAL_ERROR/u);
});

test('enquiry access requires an explicit grant independent of staff role', () => {
  const adminWithoutGrant = { _id: 'a', name: 'Admin', role: 'admin' };
  const editorWithoutGrant = { _id: 'e', name: 'Editor', role: 'editor' };
  const permittedEditor = {
    _id: 'p',
    name: 'Permitted editor',
    role: 'editor',
    permissions: { enquiriesHandle: true },
  };
  assert.equal(canHandleEnquiries(adminWithoutGrant), false);
  assert.equal(canHandleEnquiries(editorWithoutGrant), false);
  assert.equal(canHandleEnquiries(permittedEditor), true);
  assert.equal(publicStaff(adminWithoutGrant).permissions.enquiriesHandle, false);
  assert.equal(publicStaff(permittedEditor).permissions.enquiriesHandle, true);
});

function healthBodyScope(body: unknown) {
  return (body as { scope?: string }).scope;
}
