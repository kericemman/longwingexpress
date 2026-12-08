import assert from 'node:assert/strict';
import test from 'node:test';
import { parseEnv } from '../src/config/env.js';
import {
  emailTemplate,
  formatEmailSender,
  processEmailJobs,
  processMailingJobs,
  type EmailPayload,
} from '../src/platform/email.js';
import type { EmailJob, EnquiryRecord } from '../src/platform/enquiries.js';
import type { PlatformStore } from '../src/platform/store.js';

const makeEnv = (overrides: Record<string, string | undefined> = {}) =>
  parseEnv({
    NODE_ENV: 'test',
    APP_ENV: 'local',
    HOST: '127.0.0.1',
    PORT: '4300',
    PUBLIC_ORIGIN: 'http://127.0.0.1:4300',
    EMAIL_DELIVERY_ENABLED: 'true',
    EMAIL_WORKER_ENABLED: 'false',
    RESEND_API_KEY: 'test-only-not-a-real-key',
    STAGING_EMAIL_ALLOWLIST: 'cargo@example.test, customer@example.test, subscriber@example.test',
    ENQUIRY_NOTIFICATION_EMAIL: 'cargo@example.test',
    EMAIL_FROM: 'Previous Sender <no-reply@example.test>',
    NEWSLETTER_EMAIL_FROM: 'Previous Team <updates@example.test>',
    ...overrides,
  });

function testRecord(job: EmailJob): EnquiryRecord {
  return {
    _id: 'isolated-enquiry',
    submissionId: 'isolated-submission',
    fingerprint: 'isolated-fingerprint',
    reference: 'LW-20261208-ISOLATED',
    input: {
      service: 'air-freight',
      name: 'Test Customer',
      email: 'customer@example.test',
    },
    privacyVersion: 'test-v1',
    version: 1,
    status: 'new',
    notes: { type: 'doc', content: [] },
    createdAt: new Date(),
    updatedAt: new Date(),
    expiresAt: new Date(Date.now() + 60_000),
    history: [],
    jobs: [job],
  } as unknown as EnquiryRecord;
}

test('sender defaults, custom names and duplicate display-name removal', () => {
  const defaults = parseEnv({
    NODE_ENV: 'test',
    APP_ENV: 'local',
    HOST: '127.0.0.1',
    PORT: '4300',
    PUBLIC_ORIGIN: 'http://127.0.0.1:4300',
  });
  assert.equal(defaults.EMAIL_FROM_NAME, 'Longwing Express');
  assert.equal(defaults.NEWSLETTER_EMAIL_FROM_NAME, 'Longwing Express Team');
  assert.equal(
    formatEmailSender(defaults.EMAIL_FROM, defaults.EMAIL_FROM_NAME),
    'Longwing Express <no-reply@longwingexpress.co.ke>',
  );
  assert.equal(
    formatEmailSender('Old Name <updates@example.test>', 'Longwing Express Team'),
    'Longwing Express Team <updates@example.test>',
  );
  assert.equal(
    formatEmailSender('updates@example.test', 'Longwing, Editorial'),
    '"Longwing, Editorial" <updates@example.test>',
  );

  const custom = makeEnv({
    EMAIL_FROM_NAME: 'Longwing Cargo Operations',
    NEWSLETTER_EMAIL_FROM_NAME: 'Longwing Editorial Team',
  });
  assert.equal(custom.EMAIL_FROM_NAME, 'Longwing Cargo Operations');
  assert.equal(custom.NEWSLETTER_EMAIL_FROM_NAME, 'Longwing Editorial Team');
});

test('sender environment values reject header injection and malformed addresses', () => {
  const base = {
    NODE_ENV: 'test',
    APP_ENV: 'local',
    HOST: '127.0.0.1',
    PORT: '4300',
    PUBLIC_ORIGIN: 'http://127.0.0.1:4300',
  };
  assert.throws(
    () => parseEnv({ ...base, EMAIL_FROM_NAME: 'Longwing\r\nBcc: bad@example.test' }),
    /EMAIL_FROM_NAME/u,
  );
  assert.throws(
    () => parseEnv({ ...base, EMAIL_FROM_NAME: '\nLongwing Express' }),
    /EMAIL_FROM_NAME/u,
  );
  assert.throws(
    () => parseEnv({ ...base, NEWSLETTER_EMAIL_FROM_NAME: 'Team\nInjected' }),
    /NEWSLETTER_EMAIL_FROM_NAME/u,
  );
  assert.throws(
    () => parseEnv({ ...base, EMAIL_FROM: 'Longwing\r\n<bad@example.test>' }),
    /EMAIL_FROM/u,
  );
  assert.throws(
    () => parseEnv({ ...base, NEWSLETTER_EMAIL_FROM: 'not-an-email' }),
    /NEWSLETTER_EMAIL_FROM/u,
  );
  assert.throws(
    () => formatEmailSender('Old <sender@example.test>', 'Bad\nName'),
    /Invalid email sender configuration/u,
  );
});

test('transactional queued emails use the configured sender display name without Resend calls', async () => {
  const env = makeEnv({ EMAIL_FROM_NAME: 'Longwing Express' });
  const job: EmailJob = {
    id: 'transactional-job',
    kind: 'acknowledgement',
    to: 'customer@example.test',
    from: 'Previous Sender <no-reply@example.test>',
    status: 'queued',
    attempts: 0,
    nextAttemptAt: new Date(),
  };
  const record = testRecord(job);
  assert.equal(
    emailTemplate(record, job, env.PUBLIC_ORIGIN, env.EMAIL_FROM_NAME).from,
    'Longwing Express <no-reply@example.test>',
  );

  let claimed = false;
  let delivery: EmailPayload | undefined;
  const store = {
    enquiries: {
      findOneAndUpdate: async (_filter: unknown, update: { $set: Record<string, unknown> }) => {
        if (claimed) return null;
        claimed = true;
        const locked = { ...job, lockId: update.$set['jobs.$.lockId'] as string };
        return { ...record, jobs: [locked] };
      },
      updateOne: async () => ({ modifiedCount: 1 }),
    },
    emailEvents: { find: () => ({ sort: () => ({ toArray: async () => [] }) }) },
  } as unknown as PlatformStore;
  const result = await processEmailJobs(env, store, async (payload) => {
    delivery = payload;
    return { id: 'resend-test-id' };
  });
  assert.equal(result.processed, 1);
  assert.equal(delivery?.from, 'Longwing Express <no-reply@example.test>');
});

test('queued newsletter emails use the editorial sender display name without Resend calls', async () => {
  const env = makeEnv({ NEWSLETTER_EMAIL_FROM_NAME: 'Longwing Express Team' });
  const job = {
    _id: 'isolated-newsletter-job',
    kind: 'article' as const,
    to: 'subscriber@example.test',
    from: 'Previous Team <updates@example.test>',
    subscriberId: 'isolated-subscriber',
    status: 'queued' as const,
    attempts: 0,
    nextAttemptAt: new Date(),
    subject: 'Isolated article update',
    title: 'Test update',
    summary: 'An isolated delivery test.',
    url: 'http://127.0.0.1:4300/articles/test-update',
    createdAt: new Date(),
  };
  let claimed = false;
  let delivery: EmailPayload | undefined;
  const store = {
    mailingJobs: {
      findOneAndUpdate: async () => {
        if (claimed) return null;
        claimed = true;
        return job;
      },
      updateOne: async () => ({ modifiedCount: 1 }),
    },
  } as unknown as PlatformStore;
  const result = await processMailingJobs(env, store, async (payload) => {
    delivery = payload;
    return { id: 'resend-test-mailing-id' };
  });
  assert.equal(result.processed, 1);
  assert.equal(delivery?.from, 'Longwing Express Team <updates@example.test>');
});
