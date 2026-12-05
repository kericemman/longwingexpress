import { dashboardSummary } from './dashboard.js';
import { staffRoutes } from './staff-routes.js';
import { searchQuerySchema } from '@longwing/shared';
import { searchPublished } from './search.js';
import { publicEnquiryRoutes, adminEnquiryRoutes } from './enquiries.js';
import { Router } from 'express';
import multer from 'multer';
import { mediaEvidenceSchema, mediaProvider, registerMedia } from './media.js';
import { reportFileProvider, validateReportPDF, validateReportDOCX } from './report-files.js';
import { canReadPrivateMedia, mediaPublicReference } from './access.js';
import { contentRoutes } from './content-routes.js';
import rateLimit from 'express-rate-limit';
import { randomBytes, randomUUID } from 'node:crypto';
import { z } from 'zod';
import { safeLink, publicReportSnapshot } from '@longwing/shared';
import type { Env } from '../config/env.js';
import { type PlatformStore, type Staff } from './store.js';
import {
  canHandleEnquiries,
  cookieToken,
  hashPassword,
  publicStaff,
  tokenHash,
  verifyPassword,
} from './auth.js';
import { WorkflowError } from './workflow.js';
import { subscriptionRoutes } from './subscriptions.js';
import { adminTestimonialRoutes, publicTestimonialRoutes } from './testimonials.js';
export function platformRoutes(
  env: Env,
  getStore: () => PlatformStore | undefined,
  files = reportFileProvider(env),
) {
  const router = Router();
  const writeOrigins = new Set([env.PUBLIC_ORIGIN]);
  if (env.APP_ENV === 'local') {
    const origin = new URL(env.PUBLIC_ORIGIN);
    if (['localhost', '127.0.0.1'].includes(origin.hostname)) {
      origin.hostname = origin.hostname === 'localhost' ? '127.0.0.1' : 'localhost';
      writeOrigins.add(origin.origin);
    }
    writeOrigins.add(`http://127.0.0.1:${env.PORT}`);
    writeOrigins.add(`http://localhost:${env.PORT}`);
  }
  router.use((_req, res, next) => {
    if (!getStore()) {
      res.status(503).json({
        error: {
          code: 'NOT_READY',
          message: 'Database is unavailable. Please try again later.',
          requestId: res.locals.requestId,
        },
      });
      return;
    }
    next();
  });
  // Browser writes require the exact site origin; CORS alone does not stop CSRF.
  router.use((req, _res, next) => {
    if (!['GET', 'HEAD'].includes(req.method) && !writeOrigins.has(req.headers.origin ?? ''))
      throw new WorkflowError(403, 'Request origin is not allowed.');
    next();
  });
  router.get('/search', async (req, res) => {
    const input = searchQuerySchema.parse(req.query);
    res.set('Cache-Control', 'no-store').json(await searchPublished(getStore()!, input));
  });
  router.use(publicEnquiryRoutes(env, getStore));
  router.use(subscriptionRoutes(env, getStore));
  router.use(publicTestimonialRoutes(env, getStore));
  let dummyHash: string | undefined;
  const loginLimit = rateLimit({
    windowMs: 15 * 60_000,
    limit: 10,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
  });
  router.post('/auth/login', loginLimit, async (req, res) => {
    const { email, password } = z
      .object({ email: z.string().email().max(254), password: z.string().min(1).max(200) })
      .strict()
      .parse(req.body);
    const store = getStore()!;
    const user = await store.users.findOne({ email: email.toLowerCase() });
    dummyHash ??= await hashPassword(randomBytes(32).toString('hex'));
    const valid = await verifyPassword(password, user?.passwordHash ?? dummyHash);
    if (!valid || !user || user.disabled || !['editor', 'admin'].includes(user.role))
      throw new WorkflowError(401, 'Email or password is incorrect.');
    const token = randomBytes(32).toString('hex');
    const csrf = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 8 * 3600_000);
    await store.sessions.insertOne({
      _id: tokenHash(token),
      userId: user._id,
      csrf,
      expiresAt,
      lastActivityAt: new Date(),
    });
    res.cookie('lw_session', token, {
      httpOnly: true,
      secure: env.APP_ENV !== 'local',
      sameSite: 'strict',
      path: '/',
      maxAge: 8 * 3600_000,
    });
    res.json({ user: publicStaff(user), csrf });
  });
  router.get('/articles', async (req, res) => {
    const page = z.coerce
      .number()
      .int()
      .min(1)
      .max(10000)
      .parse(req.query.page ?? 1);
    res.json(await getStore()!.publicArticles(page));
  });
  router.get('/articles/:slug', async (req, res) => {
    const slug = z
      .string()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
      .max(100)
      .parse(req.params.slug);
    const article = await getStore()!.publicArticle(slug);
    if (!article) throw new WorkflowError(404, 'Article not found.');
    res.json(article);
  });
  router.get('/statistics', async (req, res) => {
    const placement = z
      .enum(['statistics', 'home', 'about', 'freight'])
      .optional()
      .parse(req.query.placement);
    res.json({ items: await getStore()!.publicStatistics(placement) });
  });
  router.get('/partners', async (_req, res) => {
    res.json({ items: await getStore()!.publicPartners() });
  });
  router.get('/company-profile', async (_req, res) => {
    const profile = await getStore()!.companyProfile.findOne({ _id: 'company-profile' });
    if (!profile) throw new WorkflowError(404, 'Company profile is not available yet.');
    const file = await getStore()!.reportFiles.findOne({
      _id: profile.fileId,
      classification: 'public',
    });
    if (!file) throw new WorkflowError(404, 'Company profile is not available yet.');
    res
      .set({ 'Cache-Control': 'public, max-age=300', 'X-Robots-Tag': 'noindex' })
      .type('application/pdf')
      .set('Content-Disposition', 'attachment; filename="Long-Wing-Express-Company-Profile.pdf"')
      .send(await files.bytes(file.publicId, 'pdf'));
  });
  router.get('/testimonials', async (_req, res) => {
    res.json({ items: await getStore()!.publicTestimonials() });
  });
  router.get('/media/:id', async (req, res) => {
    const id = z.string().uuid().parse(req.params.id);
    const store = getStore()!;
    const asset = await store.media.findOne({ _id: id });
    if (!asset) throw new WorkflowError(404, 'Image not found.');
    const published =
      (!asset.scope || asset.scope === 'editorial') && (await mediaPublicReference(store, id));
    if (!published) {
      const token = cookieToken(req);
      const session = token
        ? await store.sessions.findOne({ _id: tokenHash(token), expiresAt: { $gt: new Date() } })
        : null;
      const user = session
        ? await store.users.findOne({ _id: session.userId, disabled: false })
        : null;
      if (!user || !(await canReadPrivateMedia(store, asset, user)))
        throw new WorkflowError(404, 'Image not found.');
    }
    res.set({
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex',
      'Referrer-Policy': 'no-referrer',
    });
    if (asset.provider === 'external' && asset.url) {
      res.redirect(302, asset.url);
      return;
    }
    if (!asset.publicId) throw new WorkflowError(404, 'Image not found.');
    res.type('image/webp').send(await mediaProvider(env).bytes(asset.publicId));
  });
  for (const module of ['team', 'case-studies', 'reports'] as const) {
    router.get(`/${module}`, async (req, res) => {
      const page = z.coerce
        .number()
        .int()
        .min(1)
        .max(10000)
        .parse(req.query.page ?? 1);
      res.json(await getStore()!.publicLibrary(module, page));
    });
    router.get(`/${module}/:slug`, async (req, res) => {
      const slug = z
        .string()
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
        .max(100)
        .parse(req.params.slug);
      const entry = await getStore()!.publicEntry(module, slug);
      if (!entry) throw new WorkflowError(404, 'Entry not found.');
      res.json(entry);
    });
  }
  router.get('/report-files/:id', async (req, res) => {
    const id = z.string().uuid().parse(req.params.id);
    const store = getStore()!;
    const file = await store.reportFiles.findOne({ _id: id });
    if (!file) throw new WorkflowError(404, 'Report file not found.');
    const published = await store.reports.findOne({
      'live.fileId': id,
      'live.visibility': 'public',
    });
    if (!published) {
      const token = cookieToken(req);
      const session = token
        ? await store.sessions.findOne({ _id: tokenHash(token), expiresAt: { $gt: new Date() } })
        : null;
      const user = session
        ? await store.users.findOne({ _id: session.userId, disabled: false })
        : null;
      const allowed =
        user &&
        (file.ownerId === user._id ||
          (await store.reports.findOne({
            'live.fileId': id,
            'live.visibility': 'private',
            'live.readerIds': user._id,
          })) ||
          (user.role === 'admin' &&
            (await store.reports.findOne({
              $and: [
                { $or: [{ state: 'in_review' }, { reviewOwnerId: user._id }] },
                { $or: [{ 'draft.fileId': id }, { 'live.fileId': id }] },
              ],
            }))));
      if (!allowed) throw new WorkflowError(404, 'Report file not found.');
    }
    res
      .set({
        'Cache-Control': 'no-store',
        'X-Robots-Tag': 'noindex, nofollow',
        'Content-Disposition': `attachment; filename="${published?.live?.slug ?? id}.${file.format ?? 'pdf'}"`,
      })
      .type(
        file.format === 'docx'
          ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
          : 'application/pdf',
      )
      .send(await files.bytes(file.publicId, file.format ?? 'pdf'));
  });
  router.use(async (req, res, next) => {
    const token = cookieToken(req);
    const store = getStore()!;
    const now = new Date();
    const idleCutoff = new Date(now.getTime() - 10 * 60_000);
    const session = token
      ? await store.sessions.findOne({
          _id: tokenHash(token),
          expiresAt: { $gt: now },
          $or: [{ lastActivityAt: { $gt: idleCutoff } }, { lastActivityAt: { $exists: false } }],
        })
      : null;
    const user = session
      ? await store.users.findOne({ _id: session.userId, disabled: false })
      : null;
    if (!session || !user || !['editor', 'admin'].includes(user.role))
      throw new WorkflowError(401, 'Sign in to continue.');
    if (!['GET', 'HEAD'].includes(req.method) && req.headers['x-csrf-token'] !== session.csrf)
      throw new WorkflowError(403, 'Session verification failed. Reload and try again.');
    res.locals.staff = user;
    res.locals.session = session;
    if (!session.lastActivityAt || now.getTime() - session.lastActivityAt.getTime() > 60_000)
      await store.sessions.updateOne({ _id: session._id }, { $set: { lastActivityAt: now } });
    next();
  });
  router.use(staffRoutes(getStore));
  router.get('/auth/me', (_req, res) =>
    res.json({ user: publicStaff(res.locals.staff as Staff), csrf: res.locals.session.csrf }),
  );
  router.post('/auth/logout', async (_req, res) => {
    await getStore()!.sessions.deleteOne({ _id: res.locals.session._id });
    res.clearCookie('lw_session', { path: '/' });
    res.status(204).end();
  });
  router.get('/admin/dashboard', async (_req, res) => {
    res.json(await dashboardSummary(getStore()!, res.locals.staff as Staff));
  });
  router.get('/admin/staff-directory', async (_req, res) => {
    if ((res.locals.staff as Staff).role !== 'admin')
      throw new WorkflowError(403, 'Administrator access is required.');
    const users = await getStore()!
      .users.find({ disabled: false }, { projection: { _id: 1, name: 1, role: 1 } })
      .limit(200)
      .toArray();
    res.json({ items: users.map((user) => ({ id: user._id, name: user.name, role: user.role })) });
  });
  router.get('/admin/internal-reports', async (_req, res) => {
    const user = res.locals.staff as Staff;
    if (user.role !== 'admin') throw new WorkflowError(403, 'Administrator access is required.');
    const records = await getStore()!
      .reports.find(
        user.role === 'admin'
          ? { 'live.visibility': 'private' }
          : { 'live.visibility': 'private', 'live.readerIds': user._id },
        { projection: { live: 1 } },
      )
      .sort({ 'live.publishedAt': -1 })
      .limit(200)
      .toArray();
    res.json({ items: records.map((record) => publicReportSnapshot(record.live!)) });
  });
  const pdfUpload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 25 * 1024 * 1024, files: 1, fields: 4, fieldSize: 4500 },
  });
  router.use('/admin/report-files', (_req, res, next) => {
    if ((res.locals.staff as Staff).role !== 'admin')
      throw new WorkflowError(403, 'Administrator access is required.');
    next();
  });
  router.post('/admin/report-files/upload', pdfUpload.single('file'), async (req, res) => {
    const user = res.locals.staff as Staff;
    if (!['editor', 'admin'].includes(user.role))
      throw new WorkflowError(403, 'Only report authors can upload files.');
    if (!req.file) throw new WorkflowError(400, 'Choose a PDF file.');
    const metadata = z
      .object({
        classification: z.enum(['private', 'public']),
        source: z.string().trim().min(5).max(4000),
        creator: z.string().trim().min(2).max(200),
        licenceEvidence: z.string().trim().min(10).max(4000),
      })
      .strict()
      .parse(req.body);
    const format = req.file.originalname.toLowerCase().endsWith('.docx') ? 'docx' : 'pdf';
    const { sha256 } =
      format === 'docx'
        ? await validateReportDOCX(req.file.buffer)
        : await validateReportPDF(req.file.buffer);
    const id = randomUUID();
    const publicId = await files.upload(req.file.buffer, id, format);
    await getStore()!.reportFiles.insertOne({
      _id: id,
      ownerId: user._id,
      publicId,
      sha256,
      format,
      ...metadata,
      createdAt: new Date(),
    });
    res.status(201).json({ id, classification: metadata.classification });
  });
  router.post('/admin/company-profile', pdfUpload.single('file'), async (req, res) => {
    const user = res.locals.staff as Staff;
    if (user.role !== 'admin') throw new WorkflowError(403, 'Administrator access is required.');
    if (!req.file || !req.file.originalname.toLowerCase().endsWith('.pdf'))
      throw new WorkflowError(400, 'Choose a PDF company profile.');
    const metadata = z
      .object({
        source: z.string().trim().min(5).max(4000),
        creator: z.string().trim().min(2).max(200),
        licenceEvidence: z.string().trim().min(10).max(4000),
      })
      .parse(req.body);
    const { sha256 } = await validateReportPDF(req.file.buffer);
    const id = randomUUID();
    const publicId = await files.upload(req.file.buffer, id, 'pdf');
    await getStore()!.reportFiles.insertOne({
      _id: id,
      ownerId: user._id,
      publicId,
      sha256,
      format: 'pdf',
      classification: 'public',
      ...metadata,
      createdAt: new Date(),
    });
    await getStore()!.companyProfile.updateOne(
      { _id: 'company-profile' },
      { $set: { fileId: id, updatedAt: new Date(), updatedBy: user._id } },
      { upsert: true },
    );
    res.status(201).json({ uploaded: true });
  });
  router.get('/admin/report-files/:id', async (req, res) => {
    const id = z.string().uuid().parse(req.params.id);
    const user = res.locals.staff as Staff;
    const store = getStore()!;
    const file = await store.reportFiles.findOne({ _id: id });
    const reviewing =
      user.role === 'admin' &&
      (await store.reports.findOne({
        $and: [
          { $or: [{ state: 'in_review' }, { reviewOwnerId: user._id }] },
          { $or: [{ 'draft.fileId': id }, { 'live.fileId': id }] },
        ],
      }));
    if (!file || (file.ownerId !== user._id && !reviewing))
      throw new WorkflowError(404, 'Report file not found.');
    res.json({
      id: file._id,
      classification: file.classification,
      format: file.format ?? 'pdf',
      source: file.source,
      creator: file.creator,
      licenceEvidence: file.licenceEvidence,
    });
  });
  router.get('/admin/report-files', async (_req, res) => {
    const user = res.locals.staff as Staff;
    const records = await getStore()!
      .reportFiles.find(
        { ownerId: user._id },
        {
          projection: {
            _id: 1,
            classification: 1,
            source: 1,
            creator: 1,
            licenceEvidence: 1,
            createdAt: 1,
          },
        },
      )
      .sort({ createdAt: -1 })
      .limit(100)
      .toArray();
    res.json({
      items: records.map((file) => ({
        id: file._id,
        classification: file.classification,
        format: file.format ?? 'pdf',
        source: file.source,
        creator: file.creator,
        licenceEvidence: file.licenceEvidence,
      })),
    });
  });
  router.get('/admin/media/:id', async (req, res) => {
    const id = z.string().uuid().parse(req.params.id);
    const user = res.locals.staff as Staff;
    const record = await getStore()!.media.findOne({ _id: id });
    if (!record || !(await canReadPrivateMedia(getStore()!, record, user, true)))
      throw new WorkflowError(404, 'Image not found.');
    res.json({
      id: record._id,
      alt: record.alt,
      creator: record.creator,
      source: record.source,
      licenceEvidence: record.licenceEvidence,
      permissionConfirmed: record.permissionConfirmed,
    });
  });
  router.get('/admin/media', async (_req, res) => {
    const user = res.locals.staff as Staff;
    const filter =
      user.role === 'editor'
        ? { ownerId: user._id }
        : { $or: [{ ownerId: user._id }, { scope: { $ne: 'private-report' as const } }] };
    const rows = await getStore()!
      .media.find({
        $and: [
          filter,
          ...(!canHandleEnquiries(user) ? [{ scope: { $ne: 'private-enquiry' as const } }] : []),
        ],
      })
      .sort({ createdAt: -1 })
      .limit(100)
      .toArray();
    res.json({
      items: rows.map((asset) => ({
        id: asset._id,
        scope: asset.scope ?? 'editorial',
        src: `/api/v1/media/${asset._id}`,
        alt: asset.alt,
        creator: asset.creator,
        source: asset.source,
        licenceEvidence: asset.licenceEvidence,
      })),
    });
  });
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024, files: 1, fields: 6, fieldSize: 2500 },
  });
  router.post(
    '/admin/media/upload',
    rateLimit({ windowMs: 60000, limit: 10 }),
    upload.single('file'),
    async (req, res) => {
      const user = res.locals.staff as Staff;
      if (!['editor', 'admin'].includes(user.role))
        throw new WorkflowError(403, 'Only content authors can upload images.');
      if (!req.file) throw new WorkflowError(400, 'Choose an image file.');
      const evidence = mediaEvidenceSchema.parse({
        ...req.body,
        permissionConfirmed: req.body.permissionConfirmed === 'true',
      });
      if (evidence.scope === 'private-enquiry' && !canHandleEnquiries(user))
        throw new WorkflowError(403, 'Enquiry-handler access is required for these uploads.');
      const id = randomUUID();
      const publicId = await mediaProvider(env).upload(req.file.buffer, id);
      res
        .status(201)
        .json(
          await registerMedia(
            getStore()!,
            user,
            evidence,
            { provider: 'cloudinary', publicId },
            id,
          ),
        );
    },
  );
  router.post('/admin/media/url', async (req, res) => {
    const user = res.locals.staff as Staff;
    if (!['editor', 'admin'].includes(user.role))
      throw new WorkflowError(403, 'Only content authors can add images.');
    const { url, ...evidence } = mediaEvidenceSchema
      .extend({ url: z.string().url().max(1000) })
      .parse(req.body);
    if (evidence.scope !== 'editorial')
      throw new WorkflowError(400, 'Private reports require private image uploads.');
    const target = new URL(url);
    if (
      !safeLink(url) ||
      target.protocol !== 'https:' ||
      /^(localhost|127\.|0\.|10\.|192\.168\.|169\.254\.|\[|172\.(1[6-9]|2\d|3[01])\.)/.test(
        target.hostname,
      )
    )
      throw new WorkflowError(400, 'Use a public HTTPS image URL.');
    res
      .status(201)
      .json(await registerMedia(getStore()!, user, evidence, { provider: 'external', url }));
  });
  router.use(adminEnquiryRoutes(env, getStore));
  router.use(adminTestimonialRoutes(env, getStore));
  router.use(contentRoutes(env, getStore));

  router.use(
    (
      error: unknown,
      _req: import('express').Request,
      res: import('express').Response,
      next: import('express').NextFunction,
    ) => {
      if (error instanceof WorkflowError) {
        res.status(error.status).json({
          error: {
            code:
              (
                {
                  400: 'VALIDATION_ERROR',
                  401: 'UNAUTHORIZED',
                  403: 'FORBIDDEN',
                  404: 'NOT_FOUND',
                  409: 'CONFLICT',
                } as { [key: number]: string }
              )[error.status] ?? 'INTERNAL_ERROR',
            message: error.message,
            requestId: res.locals.requestId,
          },
        });
        return;
      }
      if (error instanceof z.ZodError) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Check the highlighted fields.',
            fields: error.issues.map((issue) => ({
              path: issue.path.join('.'),
              message: issue.message,
            })),
            requestId: res.locals.requestId,
          },
        });
        return;
      }
      if (typeof error === 'object' && error && 'code' in error && error.code === 11000) {
        res.status(409).json({
          error: {
            code: 'CONFLICT',
            message: 'That record URL or staff email is already in use.',
            requestId: res.locals.requestId,
          },
        });
        return;
      }
      if (error instanceof multer.MulterError) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message:
              'Image upload must be one file under 10 MB with its source and licence details.',
            requestId: res.locals.requestId,
          },
        });
        return;
      }
      next(error);
    },
  );
  return router;
}
