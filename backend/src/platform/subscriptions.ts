import { randomBytes, randomUUID } from 'node:crypto';
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import type { Env } from '../config/env.js';
import type { PlatformStore } from './store.js';
import type { PublicArticle } from '@longwing/shared';

export const subscriptionSchema = z
  .object({
    email: z
      .email()
      .max(254)
      .transform((value) => value.toLowerCase()),
    name: z.string().trim().max(100).default(''),
    consent: z.literal(true),
    sourcePath: z
      .string()
      .regex(/^\/[a-zA-Z0-9/_.-]*$/)
      .max(200),
    privacyVersion: z.string().min(1).max(80),
  })
  .strict();

export async function recordSubscription(
  store: PlatformStore,
  env: Env,
  input: z.infer<typeof subscriptionSchema>,
) {
  const now = new Date();
  const existing = await store.subscribers.findOne({ email: input.email });
  const subscriberId = existing?._id ?? randomUUID();
  const unsubscribeToken = existing?.unsubscribeToken ?? randomBytes(32).toString('hex');
  await store.subscribers.updateOne(
    { email: input.email },
    {
      $set: {
        name: input.name,
        status: 'active',
        consentedAt: now,
        sourcePath: input.sourcePath,
        privacyVersion: input.privacyVersion,
        unsubscribeToken,
        updatedAt: now,
      },
      $setOnInsert: { _id: subscriberId, email: input.email },
    },
    { upsert: true },
  );
  await store.mailingJobs.insertOne({
    _id: randomUUID(),
    kind: 'confirmation',
    to: input.email,
    from: env.NEWSLETTER_EMAIL_FROM,
    subscriberId,
    status: 'queued',
    attempts: 0,
    nextAttemptAt: now,
    subject: 'You are subscribed to Long Wing Express updates',
    title: 'Subscription confirmed',
    summary: 'You will receive selected Long Wing Express articles and company updates.',
    url: `${env.PUBLIC_ORIGIN}/articles`,
    createdAt: now,
  });
  return subscriberId;
}

export function subscriptionRoutes(env: Env, getStore: () => PlatformStore | undefined) {
  const router = Router();
  router.post(
    '/subscriptions',
    rateLimit({
      windowMs: 15 * 60_000,
      limit: 8,
      standardHeaders: 'draft-8',
      legacyHeaders: false,
    }),
    async (req, res) => {
      if (
        env.APP_ENV === 'production' &&
        (env.ENQUIRY_POLICY_APPROVED !== 'true' || env.ENQUIRY_PRIVACY_VERSION === 'development-v1')
      ) {
        res.status(503).json({
          error: { message: 'Online subscriptions are not available yet. Please contact us.' },
        });
        return;
      }
      const input = subscriptionSchema.parse(req.body);
      if (input.privacyVersion !== env.ENQUIRY_PRIVACY_VERSION) {
        res
          .status(409)
          .json({ error: { message: 'The privacy notice changed. Reload and try again.' } });
        return;
      }
      await recordSubscription(getStore()!, env, input);
      res.status(201).json({ subscribed: true });
    },
  );
  return router;
}

export async function queueArticleUpdate(
  store: PlatformStore,
  env: Env,
  articleId: string,
  article: PublicArticle,
) {
  const subscribers = await store.subscribers.find({ status: 'active' }).limit(10000).toArray();
  if (!subscribers.length) return;
  const now = new Date();
  const jobs = subscribers.map((subscriber) => ({
    _id: `${articleId}:${article.publishedAt}:${subscriber._id}`,
    kind: 'article' as const,
    to: subscriber.email,
    from: env.NEWSLETTER_EMAIL_FROM,
    subscriberId: subscriber._id,
    status: 'queued' as const,
    attempts: 0,
    nextAttemptAt: now,
    subject: `Long Wing Express insight · ${article.title}`,
    title: article.title,
    summary: article.summary,
    url: `${env.PUBLIC_ORIGIN}/articles/${article.slug}`,
    createdAt: now,
  }));
  try {
    await store.mailingJobs.insertMany(jobs, { ordered: false });
  } catch (error) {
    if (!(typeof error === 'object' && error !== null && 'code' in error && error.code === 11000))
      throw error;
  }
}
