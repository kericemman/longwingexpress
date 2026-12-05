import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { Router } from 'express';
import multer from 'multer';
import rateLimit from 'express-rate-limit';
import { testimonialInputSchema, slugFromTitle } from '@longwing/shared';
import type { Env } from '../config/env.js';
import type { PlatformStore, Staff, Testimonial } from './store.js';
import { mediaProvider } from './media.js';
import { WorkflowError } from './workflow.js';
import { recordSubscription } from './subscriptions.js';

const tokenHash = (token: string) => createHash('sha256').update(token).digest('hex');
const tokenPattern = /^[a-f0-9]{64}$/;
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 10, fieldSize: 5000 },
});

export function publicTestimonialRoutes(env: Env, getStore: () => PlatformStore | undefined) {
  const router = Router();
  router.get('/testimonial-submissions/:token', async (req, res) => {
    const token = String(req.params.token);
    if (!tokenPattern.test(token))
      throw new WorkflowError(404, 'This testimonial link is invalid.');
    const invite = await getStore()!.testimonialInvites.findOne({
      tokenHash: tokenHash(token),
      expiresAt: { $gt: new Date() },
      usedAt: { $exists: false },
    });
    if (!invite)
      throw new WorkflowError(410, 'This testimonial link has expired or was already used.');
    res.set('Cache-Control', 'no-store').json({ available: true });
  });
  router.post(
    '/testimonial-submissions/:token',
    rateLimit({
      windowMs: 15 * 60_000,
      limit: 5,
      standardHeaders: 'draft-8',
      legacyHeaders: false,
    }),
    upload.single('image'),
    async (req, res) => {
      const token = String(req.params.token);
      if (!tokenPattern.test(token))
        throw new WorkflowError(404, 'This testimonial link is invalid.');
      const store = getStore()!;
      const now = new Date();
      const invite = await store.testimonialInvites.findOneAndUpdate(
        { tokenHash: tokenHash(token), expiresAt: { $gt: now }, usedAt: { $exists: false } },
        { $set: { usedAt: now } },
        { returnDocument: 'after' },
      );
      if (!invite)
        throw new WorkflowError(410, 'This testimonial link has expired or was already used.');
      try {
        let imageId: string | undefined;
        if (req.file) {
          imageId = randomUUID();
          const publicId = await mediaProvider(env).upload(req.file.buffer, imageId);
          await store.media.insertOne({
            _id: imageId,
            ownerId: invite.createdBy,
            alt: `${String(req.body.name || 'Client').trim()} testimonial portrait or logo`,
            source: 'Submitted through a private Long Wing Express testimonial link',
            creator: String(req.body.name || 'Client').trim(),
            licenceEvidence: 'Client confirmed publication approval in the testimonial form.',
            permissionConfirmed: true,
            scope: 'editorial',
            provider: 'cloudinary',
            publicId,
            createdAt: now,
          });
        }
        const base = slugFromTitle(`${req.body.name ?? ''} ${req.body.title ?? ''}`);
        let slug = base;
        let suffix = 1;
        while (await store.testimonials.findOne({ 'draft.slug': slug }))
          slug = `${base}-${++suffix}`;
        const input = testimonialInputSchema.parse({
          name: req.body.name,
          slug,
          email: String(req.body.email ?? '').toLowerCase(),
          title: req.body.title,
          testimonial: req.body.testimonial,
          ...(imageId ? { imageId } : {}),
          publicationApproved: req.body.publicationApproved === 'true',
          mailingListConsent: req.body.mailingListConsent === 'true',
          displayOrder: 0,
        });
        if (!input.publicationApproved)
          throw new WorkflowError(400, 'Publication approval is required to submit a testimonial.');
        const id = randomUUID();
        const draft = { ...input, authorId: randomUUID(), authorName: input.name, revision: 1 };
        const record: Testimonial = {
          _id: id,
          version: 1,
          draft,
          state: 'in_review',
          updatedAt: now,
          draftMediaIds: imageId ? [imageId] : [],
          history: [{ action: 'client-submit', actorId: draft.authorId, at: now, revision: draft }],
        };
        await store.testimonials.insertOne(record);
        await store.testimonialInvites.updateOne(
          { _id: invite._id },
          { $set: { testimonialId: id } },
        );
        if (input.mailingListConsent)
          await recordSubscription(store, env, {
            email: input.email,
            name: input.name,
            consent: true,
            sourcePath: '/testimonial-submission',
            privacyVersion: env.ENQUIRY_PRIVACY_VERSION,
          });
        res.status(201).json({ submitted: true });
      } catch (error) {
        await store.testimonialInvites.updateOne(
          { _id: invite._id, testimonialId: { $exists: false } },
          { $unset: { usedAt: '' } },
        );
        throw error;
      }
    },
  );
  return router;
}

export function adminTestimonialRoutes(env: Env, getStore: () => PlatformStore | undefined) {
  const router = Router();
  router.post('/admin/testimonial-invites', async (_req, res) => {
    const user = res.locals.staff as Staff;
    if (user.role !== 'admin') throw new WorkflowError(403, 'Administrator access is required.');
    const token = randomBytes(32).toString('hex');
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 30 * 86400000);
    await getStore()!.testimonialInvites.insertOne({
      _id: randomUUID(),
      tokenHash: tokenHash(token),
      createdBy: user._id,
      createdAt: now,
      expiresAt,
    });
    res.status(201).json({
      url: `${env.PUBLIC_ORIGIN}/testimonial/${token}`,
      expiresAt: expiresAt.toISOString(),
    });
  });
  return router;
}
