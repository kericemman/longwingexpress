import { attentionJobStatuses } from './dashboard.js';
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { createHash, randomUUID } from 'node:crypto';
import { z } from 'zod';
import { enquiryInputSchema, enquiryStatuses, type EnquiryInput } from '@longwing/shared';
import type { Env } from '../config/env.js';
import type { PlatformStore, Staff } from './store.js';
import { canDeliverEmail } from '../services/integration-policy.js';
import { WorkflowError } from './workflow.js';
import { canHandleEnquiries } from './auth.js';
import { recordSubscription } from './subscriptions.js';
export type EmailJob = {
  id: string;
  kind: 'notification' | 'acknowledgement';
  to: string;
  from: string;
  status:
    | 'queued'
    | 'processing'
    | 'retry'
    | 'sent'
    | 'delivered'
    | 'delivery_delayed'
    | 'bounced'
    | 'complained'
    | 'failed'
    | 'blocked'
    | 'attention';
  attempts: number;
  nextAttemptAt: Date;
  firstAttemptAt?: Date;
  lockId?: string;
  lockedUntil?: Date;
  providerId?: string;
  errorCode?: string;
};
export type EnquiryRecord = {
  _id: string;
  submissionId: string;
  fingerprint: string;
  reference: string;
  input: EnquiryInput;
  privacyVersion: string;
  version: number;
  status: (typeof enquiryStatuses)[number];
  assigneeId?: string;
  notesMediaIds?: string[];
  notes: import('@longwing/shared').RichDocument;
  createdAt: Date;
  updatedAt: Date;
  expiresAt: Date;
  history: { actorId: string; at: Date; status: string; assigneeId?: string }[];
  jobs: EmailJob[];
};
export type EmailEvent = {
  _id: string;
  providerId: string;
  type: string;
  at: Date;
  expiresAt: Date;
};
export function requireEnquiryHandler(user: Staff) {
  if (!canHandleEnquiries(user))
    throw new WorkflowError(403, 'Enquiry-handler access is required.');
}
export function publicEnquiryRoutes(env: Env, getStore: () => PlatformStore | undefined) {
  const router = Router();
  router.get('/enquiries/options', (_req, res) =>
    res.json({
      privacyVersion: env.ENQUIRY_PRIVACY_VERSION,
      retentionDays: env.ENQUIRY_RETENTION_DAYS,
      available:
        env.APP_ENV !== 'production' ||
        (env.ENQUIRY_POLICY_APPROVED === 'true' &&
          env.ENQUIRY_PRIVACY_VERSION !== 'development-v1'),
    }),
  );
  router.post(
    '/enquiries',
    rateLimit({
      windowMs: 15 * 60_000,
      limit: 8,
      standardHeaders: 'draft-8',
      legacyHeaders: false,
      handler: (_req, res) =>
        res.status(429).json({
          error: {
            code: 'RATE_LIMITED',
            message: 'Please wait before submitting another enquiry.',
          },
        }),
    }),
    async (req, res) => {
      if (env.APP_ENV === 'production' && env.ENQUIRY_POLICY_APPROVED !== 'true')
        throw new WorkflowError(
          503,
          'Online enquiries are not available yet. Please contact the company directly.',
        );
      const input = enquiryInputSchema.parse(req.body);
      if (input.website) throw new WorkflowError(400, 'The enquiry could not be accepted.');
      if (input.privacyVersion !== env.ENQUIRY_PRIVACY_VERSION)
        throw new WorkflowError(
          409,
          'The privacy notice changed. Reload the form before submitting.',
        );
      const fingerprint = createHash('sha256').update(JSON.stringify(input)).digest('hex');
      const store = getStore()!;
      const previous = await store.enquiries.findOne({ submissionId: input.submissionId });
      if (previous) {
        if (previous.fingerprint !== fingerprint)
          throw new WorkflowError(
            409,
            'This submission reference was used for different details. Start a new enquiry.',
          );
        res.json({ reference: previous.reference, accepted: true });
        return;
      }
      const now = new Date();
      const reference = `LW-${now.toISOString().slice(0, 10).replaceAll('-', '')}-${randomUUID().slice(0, 18).replaceAll('-', '').toUpperCase()}`;
      const jobs: EmailJob[] = (['notification', 'acknowledgement'] as const).map((kind) => ({
        id: randomUUID(),
        kind,
        to: kind === 'notification' ? env.ENQUIRY_NOTIFICATION_EMAIL : input.email,
        from: env.EMAIL_FROM,
        status: kind === 'notification' && !env.ENQUIRY_NOTIFICATION_EMAIL ? 'blocked' : 'queued',
        attempts: 0,
        nextAttemptAt: now,
      }));
      const record: EnquiryRecord = {
        _id: randomUUID(),
        submissionId: input.submissionId,
        fingerprint,
        reference,
        input,
        privacyVersion: input.privacyVersion,
        version: 1,
        status: 'new',
        notes: { type: 'doc', content: [{ type: 'paragraph' }] },
        createdAt: now,
        updatedAt: now,
        expiresAt: new Date(now.getTime() + env.ENQUIRY_RETENTION_DAYS * 86400000),
        history: [],
        jobs,
      };
      try {
        await store.enquiries.insertOne(record);
      } catch (error) {
        if (
          typeof error === 'object' &&
          error !== null &&
          'code' in error &&
          error.code === 11000
        ) {
          const duplicate = await store.enquiries.findOne({ submissionId: input.submissionId });
          if (duplicate?.fingerprint === fingerprint) {
            res.json({ reference: duplicate.reference, accepted: true });
            return;
          }
        }
        throw error;
      }
      if (input.marketingConsent)
        await recordSubscription(store, env, {
          email: input.email,
          name: input.name,
          consent: true,
          sourcePath: input.sourcePath,
          privacyVersion: input.privacyVersion,
        });
      res.status(201).json({ reference, accepted: true });
    },
  );
  return router;
}
export function adminEnquiryRoutes(env: Env, getStore: () => PlatformStore | undefined) {
  const router = Router();
  router.use('/admin/enquiries', (_req, res, next) => {
    requireEnquiryHandler(res.locals.staff as Staff);
    next();
  });
  router.get('/admin/enquiries/handlers', async (_req, res) => {
    const users = await getStore()!
      .users.find(
        { disabled: false, role: { $in: ['editor', 'admin'] } },
        { projection: { _id: 1, name: 1 } },
      )
      .limit(200)
      .toArray();
    res.json({ items: users.map((u) => ({ id: u._id, name: u.name })) });
  });
  router.get('/admin/enquiries', async (req, res) => {
    const query = z
      .object({
        page: z.coerce.number().int().min(1).max(10000).default(1),
        status: z.enum(enquiryStatuses).optional(),
        service: z
          .enum([
            'air-freight',
            'air-charter',
            'gsa',
            'flight-support',
            'aircraft-leasing',
            'consultancy',
            'general',
          ])
          .optional(),
        assigneeId: z.string().uuid().optional(),
        focus: z.enum(['open', 'unassigned', 'email']).optional(),
      })
      .strict()
      .parse(req.query);
    const filter = {
      expiresAt: { $gt: new Date() },
      ...(query.status ? { status: query.status } : {}),
      ...(query.service ? { 'input.service': query.service } : {}),
      ...(query.assigneeId ? { assigneeId: query.assigneeId } : {}),
      ...(query.focus === 'open' ? { status: { $ne: 'closed' as const } } : {}),
      ...(query.focus === 'unassigned'
        ? { status: { $ne: 'closed' as const }, assigneeId: { $exists: false } }
        : {}),
      ...(query.focus === 'email'
        ? { jobs: { $elemMatch: { status: { $in: attentionJobStatuses } } } }
        : {}),
    };
    const store = getStore()!;
    const [items, total] = await Promise.all([
      store.enquiries
        .find(filter, {
          projection: {
            _id: 1,
            reference: 1,
            status: 1,
            'input.service': 1,
            'input.organisation': 1,
            createdAt: 1,
            assigneeId: 1,
          },
        })
        .sort({ createdAt: -1 })
        .skip((query.page - 1) * 12)
        .limit(12)
        .toArray(),
      store.enquiries.countDocuments(filter),
    ]);
    res.json({ items, total, page: query.page });
  });
  router.get('/admin/enquiries/:id', async (req, res) => {
    const id = z.string().uuid().parse(req.params.id);
    const record = await getStore()!.enquiries.findOne({ _id: id, expiresAt: { $gt: new Date() } });
    if (!record) throw new WorkflowError(404, 'Enquiry not found.');
    const {
      _id,
      reference,
      input,
      version,
      status,
      assigneeId,
      notes,
      createdAt,
      updatedAt,
      expiresAt,
      history,
      jobs,
    } = record;
    res.json({
      _id,
      reference,
      input,
      version,
      status,
      assigneeId,
      notes,
      createdAt,
      updatedAt,
      expiresAt,
      history,
      jobs: jobs.map(({ kind, status, attempts, errorCode }) => ({
        kind,
        status,
        attempts,
        errorCode,
      })),
    });
  });
  router.post('/admin/enquiries/:id/retry', async (req, res) => {
    const id = z.string().uuid().parse(req.params.id),
      { version, kind, confirm } = z
        .object({
          version: z.number().int().positive(),
          kind: z.enum(['notification', 'acknowledgement']),
          confirm: z.literal(true),
        })
        .strict()
        .parse(req.body);
    if (!confirm) throw new WorkflowError(400, 'Confirm this retry.');
    const store = getStore()!;
    const record = await store.enquiries.findOne({
      _id: id,
      version,
      expiresAt: { $gt: new Date() },
    });
    if (!record) throw new WorkflowError(409, 'Reload the enquiry before retrying.');
    const job = record.jobs.find((j) => j.kind === kind);
    if (!job || !['attention', 'blocked'].includes(job.status))
      throw new WorkflowError(400, 'This email is not eligible for retry.');
    if (job.firstAttemptAt && Date.now() - job.firstAttemptAt.getTime() >= 23 * 3600000)
      throw new WorkflowError(
        409,
        'Reconcile this job with the provider before creating a new send. Its safe retry window expired.',
      );
    if (!canDeliverEmail(env, job.to))
      throw new WorkflowError(
        403,
        'Delivery or this recipient is not enabled in the current environment.',
      );
    const updated = await store.enquiries.updateOne(
      { _id: id, version, 'jobs.id': job.id },
      {
        $set: {
          'jobs.$.status': 'queued',
          'jobs.$.nextAttemptAt': new Date(),
          'jobs.$.attempts': 0,
          'jobs.$.errorCode': '',
        },
        $inc: { version: 1 },
      },
    );
    if (!updated.matchedCount) throw new WorkflowError(409, 'Reload before retrying.');
    res.json({ queued: true });
  });
  router.post('/admin/enquiries/:id', async (req, res) => {
    const id = z.string().uuid().parse(req.params.id);
    const { version, status, assigneeId, notes } = z
      .object({
        version: z.number().int().positive(),
        status: z.enum(enquiryStatuses),
        assigneeId: z.string().uuid().optional(),
        focus: z.enum(['open', 'unassigned', 'email']).optional(),
        notes: z.unknown(),
      })
      .strict()
      .parse(req.body);
    const { richDocumentSchema, mediaIds } = await import('@longwing/shared');
    const doc = richDocumentSchema.parse(notes);
    for (const id of mediaIds(doc)) {
      const asset = await getStore()!.media.findOne({
        _id: id,
        scope: 'private-enquiry',
        permissionConfirmed: true,
      });
      if (
        !asset ||
        !(await (
          await import('./access.js')
        ).canReadPrivateMedia(getStore()!, asset, res.locals.staff as Staff, true))
      )
        throw new WorkflowError(400, 'Use private enquiry uploads for internal notes.');
    }
    const store = getStore()!;
    if (
      assigneeId &&
      !(await store.users.findOne({
        _id: assigneeId,
        disabled: false,
        role: { $in: ['editor', 'admin'] },
      }))
    )
      throw new WorkflowError(400, 'Choose an active enquiry handler.');
    const at = new Date();
    const change = {
      status,
      notes: doc,
      notesMediaIds: mediaIds(doc),
      updatedAt: at,
      ...(assigneeId ? { assigneeId } : {}),
    };
    const result = await store.enquiries.updateOne(
      { _id: id, version, expiresAt: { $gt: at } },
      {
        $set: change,
        ...(!assigneeId ? { $unset: { assigneeId: '' } } : {}),
        $inc: { version: 1 },
        $push: {
          history: {
            actorId: (res.locals.staff as Staff)._id,
            at,
            status,
            ...(assigneeId ? { assigneeId } : {}),
          },
        },
      },
    );
    if (!result.matchedCount)
      throw new WorkflowError(409, 'This enquiry changed or expired. Reload before saving.');
    const current = await store.enquiries.findOne({ _id: id }, { projection: { expiresAt: 1 } });
    if (current && mediaIds(doc).length)
      await store.media.updateMany(
        { _id: { $in: mediaIds(doc) }, scope: 'private-enquiry' },
        { $max: { enquiryExpiresAt: current.expiresAt } },
      );
    res.json({ saved: true });
  });
  return router;
}
