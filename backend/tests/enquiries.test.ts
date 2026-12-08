import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import test from 'node:test';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/http/app.js';
import { parseEnv } from '../src/config/env.js';
import { platformRoutes } from '../src/platform/routes.js';
import { connectPlatform } from '../src/platform/store.js';

test('approved enquiry intake persists once with email delivery disabled; production policy remains enforced', async () => {
  const mongo = await MongoMemoryServer.create();
  const platform = await connectPlatform(mongo.getUri(), 'longwing_isolated_enquiries');
  const localEnv = parseEnv({
    NODE_ENV: 'test',
    APP_ENV: 'local',
    HOST: '127.0.0.1',
    PORT: '4300',
    PUBLIC_ORIGIN: 'http://127.0.0.1:4300',
    MONGODB_URI: mongo.getUri(),
    MONGODB_DATABASE: 'longwing_isolated_enquiries',
    ENQUIRY_POLICY_APPROVED: 'true',
    ENQUIRY_PRIVACY_VERSION: 'test-privacy-v1',
    ENQUIRY_RETENTION_DAYS: '30',
    EMAIL_DELIVERY_ENABLED: 'false',
    EMAIL_WORKER_ENABLED: 'false',
    ENQUIRY_NOTIFICATION_EMAIL: 'cargo@longwingexpress.example',
    EMAIL_FROM: 'no-reply@longwingexpress.example',
    NEWSLETTER_EMAIL_FROM: 'notifications@longwingexpress.example',
  });
  const localServer = createServer(
    createApp(
      localEnv,
      platformRoutes(localEnv, () => platform.store),
    ),
  );
  await new Promise<void>((resolve) => localServer.listen(0, '127.0.0.1', resolve));
  const localAddress = localServer.address() as AddressInfo;
  const submissionId = 'cd51ea1f-6a43-48ec-ade5-28e1109656d6';
  const input = {
    submissionId,
    service: 'air-freight',
    name: 'Test Contact',
    organisation: 'Example Test Company',
    email: 'test.contact@example.test',
    phone: '',
    message: 'Please assess a sample test cargo shipment.',
    details: {
      origin: 'Nairobi, Kenya',
      destination: 'Kigali, Rwanda',
      commodity: 'Test cartons',
      weightKg: '12.5',
      readyDate: '',
    },
    consent: true,
    marketingConsent: false,
    privacyVersion: 'test-privacy-v1',
    sourcePath: '/request-quote',
    website: '',
  };

  const productionEnv = parseEnv({
    NODE_ENV: 'production',
    APP_ENV: 'production',
    HOST: '127.0.0.1',
    PORT: '4300',
    PUBLIC_ORIGIN: 'https://longwingexpress.example',
    MONGODB_URI: mongo.getUri(),
    MONGODB_DATABASE: 'longwing_production',
    MEDIA_NAMESPACE: 'longwing/production',
    ENQUIRY_POLICY_APPROVED: 'false',
    ENQUIRY_PRIVACY_VERSION: 'development-v1',
    ENQUIRY_RETENTION_DAYS: '30',
    EMAIL_DELIVERY_ENABLED: 'false',
    EMAIL_WORKER_ENABLED: 'false',
  });
  const productionServer = createServer(
    createApp(
      productionEnv,
      platformRoutes(productionEnv, () => platform.store),
    ),
  );

  try {
    const origin = `http://127.0.0.1:${localAddress.port}`;
    const optionsResponse = await fetch(`${origin}/api/v1/enquiries/options`);
    assert.equal(optionsResponse.status, 200);
    assert.deepEqual(await optionsResponse.json(), {
      privacyVersion: 'test-privacy-v1',
      retentionDays: 30,
      available: true,
    });

    const first = await fetch(`${origin}/api/v1/enquiries`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        origin: localEnv.PUBLIC_ORIGIN,
      },
      body: JSON.stringify(input),
    });
    assert.equal(first.status, 201);
    const accepted = (await first.json()) as { accepted: boolean; reference: string };
    assert.equal(accepted.accepted, true);
    assert.match(accepted.reference, /^LW-\d{8}-[A-F0-9]+$/);

    const retry = await fetch(`${origin}/api/v1/enquiries`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        origin: localEnv.PUBLIC_ORIGIN,
      },
      body: JSON.stringify(input),
    });
    assert.equal(retry.status, 200);
    assert.equal((await retry.json()).reference, accepted.reference);
    assert.equal(await platform.store.enquiries.countDocuments({ submissionId }), 1);
    const stored = await platform.store.enquiries.findOne({ submissionId });
    assert.equal(stored?.status, 'new');
    assert.equal(stored?.jobs.length, 2);
    assert.ok(stored?.jobs.every((job) => job.status === 'queued'));

    await new Promise<void>((resolve) => productionServer.listen(0, '127.0.0.1', resolve));
    const productionAddress = productionServer.address() as AddressInfo;
    const productionOrigin = `http://127.0.0.1:${productionAddress.port}`;
    const blocked = await fetch(`${productionOrigin}/api/v1/enquiries`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        origin: productionEnv.PUBLIC_ORIGIN,
      },
      body: JSON.stringify({ ...input, submissionId: '817d91d4-dcb5-4b2d-80e8-d1d724d0f15e' }),
    });
    assert.equal(blocked.status, 503);
    assert.equal(
      await platform.store.enquiries.countDocuments({
        submissionId: '817d91d4-dcb5-4b2d-80e8-d1d724d0f15e',
      }),
      0,
    );
  } finally {
    await new Promise<void>((resolve) => localServer.close(() => resolve()));
    if (productionServer.listening)
      await new Promise<void>((resolve) => productionServer.close(() => resolve()));
    await platform.client.close();
    await mongo.stop();
  }
});
