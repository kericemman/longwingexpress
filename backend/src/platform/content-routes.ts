import type { Filter } from 'mongodb';
import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import {
  contentSchemas,
  slugFromTitle,
  contentMediaIds,
  plainText,
  type ContentInput,
  type ContentModule,
} from '@longwing/shared';
import type { PlatformStore, Staff, EditorialRecord } from './store.js';
import { transition, WorkflowError } from './workflow.js';
import { canReadReportDraft, canReadPrivateMedia, contentAccessFilter } from './access.js';
import type { Env } from '../config/env.js';
import { queueArticleUpdate } from './subscriptions.js';
export function contentRoutes(env: Env, getStore: () => PlatformStore | undefined) {
  const router = Router();
  const editorModules = new Set<ContentModule>(['articles', 'statistics', 'partners']);
  for (const module of Object.keys(contentSchemas) as ContentModule[]) {
    const collection = () => getStore()!.content(module);
    router.use(`/admin/${module}`, (_req, res, next) => {
      const user = res.locals.staff as Staff;
      if (user.role !== 'admin' && !(user.role === 'editor' && editorModules.has(module)))
        throw new WorkflowError(403, 'This section requires administrator access.');
      next();
    });
    router.get(`/admin/${module}/:id`, async (req, res) => {
      const id = z.string().uuid().parse(req.params.id);
      const user = res.locals.staff as Staff;
      const record = await collection().findOne({
        $and: [contentAccessFilter(module, user), { _id: id }],
      });
      if (!record) throw new WorkflowError(404, 'Content not found.');
      res.json(record);
    });
    router.get(`/admin/${module}`, async (req, res) => {
      const page = z.coerce
        .number()
        .int()
        .min(1)
        .max(10000)
        .parse(req.query.page ?? 1);
      const user = res.locals.staff as Staff;
      const access = contentAccessFilter(module, user);
      const query =
        module === 'articles'
          ? z
              .object({
                q: z.string().trim().max(120).default(''),
                state: z
                  .enum(['all', 'draft', 'in_review', 'published', 'archived', 'trashed'])
                  .default('all'),
              })
              .parse(req.query)
          : { q: '', state: 'all' as const };
      const filter: Filter<EditorialRecord> = {
        $and: [
          access,
          ...(query.q
            ? [
                {
                  'draft.title': {
                    $regex: query.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
                    $options: 'i',
                  },
                },
              ]
            : []),
          ...(query.state === 'published'
            ? [{ live: { $exists: true } }]
            : query.state !== 'all'
              ? [{ state: query.state }]
              : []),
        ],
      };
      const counts =
        module === 'articles'
          ? Object.fromEntries(
              await Promise.all(
                (['all', 'draft', 'in_review', 'published', 'archived', 'trashed'] as const).map(
                  async (state) => [
                    state,
                    await collection().countDocuments({
                      $and: [
                        access,
                        ...(state === 'all'
                          ? []
                          : state === 'published'
                            ? [{ live: { $exists: true } }]
                            : [{ state }]),
                      ],
                    }),
                  ],
                ),
              ),
            )
          : undefined;
      const [items, total] = await Promise.all([
        collection()
          .find(filter)
          .sort({ updatedAt: -1, _id: 1 })
          .skip((page - 1) * 12)
          .limit(12)
          .toArray(),
        collection().countDocuments(filter),
      ]);
      res.json({ items, total, page, ...(counts ? { counts } : {}) });
    });
    const parse = async (raw: unknown, current?: EditorialRecord): Promise<ContentInput> => {
      const data = z.record(z.string(), z.unknown()).parse(raw);
      const title = data.title ?? data.name ?? data.label;
      const base = slugFromTitle(typeof title === 'string' ? title : '');
      let slug = current?.live?.slug ?? base;
      if (!current?.live) {
        let suffix = 1;
        while (
          await collection().findOne({
            'draft.slug': slug,
            ...(current ? { _id: { $ne: current._id } } : {}),
          })
        ) {
          slug = `${base}-${++suffix}`;
          if (suffix > 1000) throw new WorkflowError(409, 'Choose a more distinctive title.');
        }
      }
      const normalized: Record<string, unknown> = { ...data, slug };
      if (module === 'team') {
        const name = typeof data.name === 'string' ? data.name.trim() : '';
        const jobTitle = typeof data.jobTitle === 'string' ? data.jobTitle.trim() : '';
        if (typeof data.seoTitle !== 'string' || !data.seoTitle.trim())
          normalized.seoTitle = `${name} | Long Wing Express`.slice(0, 70);
        if (typeof data.seoDescription !== 'string' || !data.seoDescription.trim())
          normalized.seoDescription = `${name} — ${jobTitle} at Long Wing Express.`.slice(0, 160);
      }
      const input = contentSchemas[module].parse(normalized);
      if (module === 'articles' && 'body' in input && input.richBody)
        return { ...input, body: plainText(input.richBody).trim() };
      return input;
    };
    async function validate(
      input: ContentInput,
      user: Staff,
      publishing = false,
      current?: EditorialRecord,
    ) {
      const store = getStore()!;
      for (const id of contentMediaIds(input)) {
        const asset = await store.media.findOne({ _id: id });
        if (
          !asset ||
          !asset.permissionConfirmed ||
          !(await canReadPrivateMedia(store, asset, user, true))
        )
          throw new WorkflowError(400, 'An image is unavailable or lacks its rights record.');
        if (
          'visibility' in input && input.visibility === 'private'
            ? asset.scope !== 'private-report'
            : asset.scope !== undefined && asset.scope !== 'editorial'
        )
          throw new WorkflowError(
            400,
            'Use private uploads for internal reports and separately cleared images for public content.',
          );
      }
      if ('body' in input && publishing && !input.coverImageId)
        throw new WorkflowError(400, 'Upload an article cover image before publishing.');
      if ('visibility' in input) {
        if (
          input.readerIds.length &&
          (await store.users.countDocuments({ _id: { $in: input.readerIds }, disabled: false })) !==
            input.readerIds.length
        )
          throw new WorkflowError(400, 'Choose active staff members as report readers.');
        if (input.fileId) {
          const file = await store.reportFiles.findOne({ _id: input.fileId });
          if (!file || (file.ownerId !== user._id && user.role !== 'admin'))
            throw new WorkflowError(400, 'That report file is not available for this revision.');
          if (file.classification !== input.visibility)
            throw new WorkflowError(
              400,
              'Upload a document with the same intended classification as this report.',
            );
          if (
            publishing &&
            input.visibility === 'public' &&
            (await store.reportFiles.findOne({ sha256: file.sha256, classification: 'private' }))
          )
            throw new WorkflowError(
              400,
              'Upload a separately redacted public document; the internal original cannot be made public.',
            );
          if (
            current?.live &&
            'visibility' in current.live &&
            current.live.visibility === 'private' &&
            input.visibility === 'public' &&
            current.live.fileId === input.fileId
          )
            throw new WorkflowError(
              400,
              'Upload a separately redacted public version before changing classification.',
            );
        } else if (publishing && !input.externalUrl)
          throw new WorkflowError(
            400,
            'Attach a PDF/DOCX or public external link before publishing a report.',
          );
      }
    }
    router.post(`/admin/${module}`, async (req, res) => {
      const user = res.locals.staff as Staff;
      if (!['editor', 'admin'].includes(user.role))
        throw new WorkflowError(403, 'Only editors and administrators can create drafts.');
      const input = await parse(req.body);
      await validate(input, user, user.role === 'admin');
      const at = new Date();
      const draft = { ...input, authorId: user._id, authorName: user.name, revision: 1 };
      const record: EditorialRecord = {
        _id: randomUUID(),
        version: 1,
        draft,
        state: 'draft',
        updatedAt: at,
        draftMediaIds: contentMediaIds(input),
        history: [{ action: 'create', actorId: user._id, at, revision: draft }],
      };
      await collection().insertOne(record);
      res.status(201).json(record);
    });
    router.post(`/admin/${module}/:id/actions`, async (req, res) => {
      const id = z.string().uuid().parse(req.params.id);
      const {
        version,
        action,
        input: raw,
        comment,
      } = z
        .object({
          version: z.number().int().positive(),
          action: z.enum([
            'save',
            'submit',
            'publish',
            'reject',
            'archive',
            'trash',
            'restore',
            'purge',
          ]),
          input: z.unknown().optional(),
          comment: z.string().trim().max(2000).optional(),
        })
        .strict()
        .parse(req.body);
      const user = res.locals.staff as Staff;
      const current = await collection().findOne({ _id: id });
      if (
        !current ||
        (module === 'reports'
          ? !canReadReportDraft(current, user)
          : user.role === 'editor' && current.draft.authorId !== user._id)
      )
        throw new WorkflowError(404, 'Record not found.');
      if (current.version !== version)
        throw new WorkflowError(409, 'This record changed. Reload before continuing.');
      if (action === 'purge') {
        if (user.role !== 'admin' || current.state !== 'trashed')
          throw new WorkflowError(
            403,
            'Only administrators can permanently delete archived content.',
          );
        await collection().deleteOne({ _id: id, version, state: 'trashed' });
        res.status(204).end();
        return;
      }
      const input = raw === undefined ? undefined : await parse(raw, current);
      if (input) await validate(input, user, false, current);
      if (action === 'publish') await validate(current.draft, user, true, current);
      let reviewOwnerId: string | undefined;
      if (action === 'submit') {
        const reviewer = await getStore()!.users.findOne(
          {
            role: 'admin',
            disabled: false,
            _id: { $nin: [current.draft.authorId, user._id] },
          },
          { projection: { _id: 1 } },
        );
        if (!reviewer)
          throw new WorkflowError(
            409,
            'A second active administrator is required to independently approve this revision.',
          );
        reviewOwnerId = reviewer._id;
      }
      const saved = transition(current, user, action, input, comment);
      if (reviewOwnerId) saved.reviewOwnerId = reviewOwnerId;
      const updated = saved;
      updated.draftMediaIds = contentMediaIds(updated.draft);
      if (!(await collection().replaceOne({ _id: id, version }, updated)).matchedCount)
        throw new WorkflowError(409, 'This record changed. Reload before continuing.');
      if (
        module === 'articles' &&
        updated.state === 'published' &&
        updated.live &&
        action === 'publish'
      )
        await queueArticleUpdate(getStore()!, env, updated._id, updated.live as never).catch(
          () => undefined,
        );
      res.json(updated);
    });
  }
  return router;
}
