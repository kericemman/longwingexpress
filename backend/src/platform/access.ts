import { contentMediaIds } from '@longwing/shared';
import type { EditorialRecord, PlatformStore, Staff } from './store.js';
import { canHandleEnquiries } from './auth.js';
export function canReadReportDraft(record: EditorialRecord, user: Staff) {
  if (user.role !== 'admin') return false;
  const live = record.live;
  const liveIsPrivate = !!live && 'visibility' in live && live.visibility === 'private';
  const liveReaders = live && 'readerIds' in live ? live.readerIds : [];
  const isPrivate =
    ('visibility' in record.draft && record.draft.visibility === 'private') || liveIsPrivate;
  if (!isPrivate) return true;
  return (
    record.draft.authorId === user._id ||
    record.reviewOwnerId === user._id ||
    liveReaders.includes(user._id)
  );
}
export async function canReadPrivateMedia(
  store: PlatformStore,
  asset: {
    _id: string;
    ownerId: string;
    scope?: string;
    createdAt?: Date;
    enquiryExpiresAt?: Date;
  },
  user: Staff,
  evidence = false,
) {
  if (asset.scope === 'private-enquiry') {
    if (
      !canHandleEnquiries(user) ||
      (asset.enquiryExpiresAt && asset.enquiryExpiresAt <= new Date())
    )
      return false;
    if (
      asset.ownerId === user._id &&
      asset.createdAt &&
      Date.now() - asset.createdAt.getTime() < 86400000
    )
      return true;
    return !!(await store.enquiries.findOne(
      { notesMediaIds: asset._id, expiresAt: { $gt: new Date() } },
      { projection: { _id: 1 } },
    ));
  }
  if (asset.ownerId === user._id) return true;
  if (asset.scope !== 'private-report') return user.role === 'admin';
  if (evidence)
    return !!(await store.reports.findOne(
      {
        reviewOwnerId: user._id,
        'draft.visibility': 'private',
        draftMediaIds: asset._id,
      },
      { projection: { _id: 1 } },
    ));
  return !!(await store.reports.findOne(
    {
      'live.visibility': 'private',
      liveMediaIds: asset._id,
      $or: [{ 'live.readerIds': user._id }, { reviewOwnerId: user._id }],
    },
    { projection: { _id: 1 } },
  ));
}
export async function mediaPublicReference(store: PlatformStore, id: string) {
  return !!(await Promise.all(
    (['articles', 'team', 'case-studies', 'reports', 'partners', 'testimonials'] as const).map(
      (module) =>
        store.content(module).findOne(
          {
            live: { $exists: true },
            liveMediaIds: id,
            ...(module === 'reports' ? { 'live.visibility': 'public' } : {}),
          },
          { projection: { _id: 1 } },
        ),
    ),
  ).then((rows) => rows.some(Boolean)));
}
export const draftMedia = (input: import('@longwing/shared').ContentInput) =>
  contentMediaIds(input);

export function contentAccessFilter(module: import('@longwing/shared').ContentModule, user: Staff) {
  if (user.role === 'admin') {
    if (module === 'reports')
      return {
        $or: [
          { 'draft.authorId': user._id },
          { reviewOwnerId: user._id },
          { 'live.readerIds': user._id },
          {
            $and: [
              { 'draft.visibility': { $ne: 'private' } },
              { 'live.visibility': { $ne: 'private' } },
            ],
          },
        ],
      };
    return {};
  }
  return { 'draft.authorId': user._id };
}
