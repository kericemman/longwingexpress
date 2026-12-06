import { contentSchemas, type ContentModule } from '@longwing/shared';
import type { PlatformStore, Staff } from './store.js';
import { contentAccessFilter } from './access.js';
import { canHandleEnquiries } from './auth.js';
export const attentionJobStatuses = [
  'attention',
  'blocked',
  'bounced',
  'failed',
  'complained',
] as const;
export async function dashboardSummary(store: PlatformStore, user: Staff) {
  const at = new Date();
  const allowedModules = (Object.keys(contentSchemas) as ContentModule[]).filter(
    (module) => user.role === 'admin' || ['articles', 'statistics', 'partners'].includes(module),
  );
  const modules = await Promise.all(
    allowedModules.map(async (module) => {
      const filter = contentAccessFilter(module, user),
        collection = store.content(module);
      const [total, drafts, review, published, queue] = await Promise.all([
        collection.countDocuments(filter),
        collection.countDocuments({ $and: [filter, { state: 'draft' }] }),
        collection.countDocuments({
          $and: [
            filter,
            { state: 'in_review' },
            ...(user.role === 'admin' ? [{ 'draft.authorId': { $ne: user._id } }] : []),
          ],
        }),
        collection.countDocuments({ $and: [filter, { live: { $exists: true } }] }),
        collection
          .find(
            {
              $and: [
                filter,
                { state: 'in_review' },
                ...(user.role === 'admin' ? [{ 'draft.authorId': { $ne: user._id } }] : []),
              ],
            },
            { projection: { 'draft.title': 1, 'draft.label': 1, 'draft.name': 1, updatedAt: 1 } },
          )
          .sort({ updatedAt: 1 })
          .limit(5)
          .toArray(),
      ]);
      return {
        module,
        total,
        drafts,
        review,
        published,
        queue: queue.map((row) => ({
          module,
          id: row._id,
          title:
            'title' in row.draft
              ? row.draft.title
              : 'label' in row.draft
                ? row.draft.label
                : row.draft.name,
          updatedAt: row.updatedAt,
        })),
      };
    }),
  );
  let inbox;
  if (canHandleEnquiries(user)) {
    const retained = { expiresAt: { $gt: at } },
      open = { ...retained, status: { $ne: 'closed' as const } };
    const [enquiries, newEnquiries, unassigned, emailAttention, rows] = await Promise.all([
      store.enquiries.countDocuments(open),
      store.enquiries.countDocuments({ ...retained, status: 'new' }),
      store.enquiries.countDocuments({ ...open, assigneeId: { $exists: false } }),
      store.enquiries.countDocuments({
        ...retained,
        jobs: { $elemMatch: { status: { $in: attentionJobStatuses } } },
      }),
      store.enquiries
        .find(retained, {
          projection: {
            _id: 1,
            reference: 1,
            'input.service': 1,
            status: 1,
            assigneeId: 1,
            createdAt: 1,
          },
        })
        .sort({ createdAt: -1, _id: 1 })
        .limit(5)
        .toArray(),
    ]);
    const oldest = await store.enquiries.findOne(open, {
      projection: { _id: 1, reference: 1, createdAt: 1 },
      sort: { createdAt: 1 },
    });
    const ids = rows.flatMap((row) => (row.assigneeId ? [row.assigneeId] : []));
    const handlers = await store.users
      .find({ _id: { $in: ids } }, { projection: { _id: 1, name: 1 } })
      .toArray();
    inbox = {
      enquiries,
      newEnquiries,
      unassigned,
      emailAttention,
      ...(oldest
        ? {
            oldestOpen: {
              id: oldest._id,
              reference: oldest.reference,
              createdAt: oldest.createdAt,
            },
          }
        : {}),
      recentEnquiries: rows.map((row) => ({
        id: row._id,
        reference: row.reference,
        service: row.input.service,
        status: row.status,
        createdAt: row.createdAt,
        assignee: handlers.find((person) => person._id === row.assigneeId)?.name ?? 'Unassigned',
      })),
    };
  }
  return {
    role: user.role,
    name: user.name,
    updatedAt: at,
    modules: modules.map((module) => ({
      module: module.module,
      total: module.total,
      drafts: module.drafts,
      review: module.review,
      published: module.published,
    })),
    reviewQueue: modules
      .flatMap((module) => module.queue)
      .sort((a, b) => new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime())
      .slice(0, 6),
    ...(inbox ?? {}),
    internalReports: await store.reports.countDocuments({
      'live.visibility': 'private',
      $or: [{ 'live.readerIds': user._id }, { reviewOwnerId: user._id }],
    }),
  };
}
