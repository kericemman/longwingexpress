import type { ContentRecord, Staff, Revision } from './store.js';
import {
  calculateReadingMinutes,
  mediaIds,
  contentMediaIds,
  type ContentInput,
  type ContentLive,
} from '@longwing/shared';
export class WorkflowError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}
export type Action = 'save' | 'submit' | 'publish' | 'reject' | 'archive' | 'trash' | 'restore';
export function transition<T extends ContentInput, P extends ContentLive>(
  article: ContentRecord<T, P>,
  actor: Staff,
  action: Action,
  input?: T,
  comment?: string,
): ContentRecord<T, P> {
  const next = structuredClone(article);
  const writable =
    actor.role === 'admin' || (actor.role === 'editor' && article.draft.authorId === actor._id);
  if (action === 'save') {
    const editableStates =
      actor.role === 'admin' ? ['draft', 'in_review', 'published'] : ['draft', 'published'];
    if (!writable || !editableStates.includes(article.state) || !input)
      throw new WorkflowError(403, 'This revision is not editable by this account.');
    // Published URLs stay stable; changing one needs a redirect workflow.
    if (article.live && input.slug !== article.live.slug)
      throw new WorkflowError(409, 'The published URL cannot change.');
    const preserveAuthor = actor.role === 'admin' && article.draft.authorId !== actor._id;
    next.draft = {
      ...input,
      authorId: preserveAuthor ? article.draft.authorId : actor._id,
      authorName: preserveAuthor ? article.draft.authorName : actor.name,
      revision: article.draft.revision + 1,
    };
    next.state = 'draft';
  } else if (action === 'submit') {
    if (!writable || article.state !== 'draft')
      throw new WorkflowError(403, 'Only the author can submit a draft.');
    next.state = 'in_review';
  } else if (action === 'publish' || action === 'reject') {
    const independentApproval =
      actor.role === 'admin' &&
      actor._id !== article.draft.authorId &&
      article.state === 'in_review';
    const adminDirectPublish =
      action === 'publish' &&
      actor.role === 'admin' &&
      ['draft', 'in_review'].includes(article.state);
    if (!independentApproval && !adminDirectPublish)
      throw new WorkflowError(
        403,
        'Administrators publish content; editor drafts must be submitted for administrator approval.',
      );
    if (action === 'reject' && !comment?.trim())
      throw new WorkflowError(400, 'Explain the changes required.');
    next.state = action === 'publish' ? 'published' : 'draft';
    if (action === 'publish') {
      if (independentApproval) next.reviewOwnerId = actor._id;
      else delete next.reviewOwnerId;
      const draft = article.draft;
      if ('label' in draft) {
        const {
          label,
          slug,
          value,
          unit,
          periodStart,
          periodEnd,
          sourceLabel,
          decimalPlaces,
          qualifier,
          placement,
          displayOrder,
        } = draft;
        next.live = {
          label,
          slug,
          value,
          unit,
          periodStart,
          periodEnd,
          sourceLabel,
          decimalPlaces,
          qualifier,
          placement,
          displayOrder,
          publishedAt: new Date().toISOString(),
        } as P;
      } else if ('relationshipCategory' in draft) {
        const { name, slug, relationshipCategory, website, logoId, displayOrder } = draft;
        next.live = {
          name,
          slug,
          relationshipCategory,
          website,
          logoId,
          displayOrder,
          publishedAt: new Date().toISOString(),
        } as P;
      } else if ('testimonial' in draft) {
        if (!draft.publicationApproved)
          throw new WorkflowError(
            400,
            'Client publication approval is required before publishing.',
          );
        const { name, slug, title, testimonial, imageId, displayOrder } = draft;
        next.live = {
          name,
          slug,
          title,
          testimonial,
          ...(imageId ? { imageId } : {}),
          displayOrder,
          publishedAt: new Date().toISOString(),
        } as P;
      } else if ('biography' in draft) {
        if (!draft.consentConfirmed || draft.consentEvidence.trim().length < 10)
          throw new WorkflowError(
            400,
            'Record permission evidence before publishing this profile.',
          );
        const {
          name,
          slug,
          jobTitle,
          biography,
          portraitId,
          profileLink,
          displayOrder,
          seoTitle,
          seoDescription,
        } = draft;
        next.live = {
          name,
          slug,
          jobTitle,
          biography,
          ...(portraitId ? { portraitId } : {}),
          profileLink,
          displayOrder,
          seoTitle,
          seoDescription,
          publishedAt: new Date().toISOString(),
        } as P;
      } else if ('challenge' in draft) {
        if (
          !draft.permissionConfirmed ||
          draft.permissionEvidence.trim().length < 10 ||
          draft.resultEvidence.trim().length < 10
        )
          throw new WorkflowError(
            400,
            'Record client permission and outcome evidence before publication.',
          );
        const {
          title,
          slug,
          summary,
          clientDisclosure,
          clientLabel,
          service,
          region,
          periodStart,
          periodEnd,
          challenge,
          approach,
          outcome,
          seoTitle,
          seoDescription,
        } = draft;
        next.live = {
          title,
          slug,
          summary,
          clientDisclosure,
          clientLabel,
          service,
          region,
          periodStart,
          periodEnd,
          challenge,
          approach,
          outcome,
          seoTitle,
          seoDescription,
          publishedAt: new Date().toISOString(),
        } as P;
      } else if ('visibility' in draft) {
        if (
          !draft.fileId ||
          !draft.rightsConfirmed ||
          draft.approvalEvidence.trim().length < 10 ||
          (draft.visibility === 'public' && !draft.redactionConfirmed)
        )
          throw new WorkflowError(
            400,
            'Attach a PDF and record rights/classification approval before publication.',
          );
        const {
          title,
          slug,
          description,
          summary,
          reportType,
          periodStart,
          periodEnd,
          visibility,
          bylineName,
          bylinePosition,
          fileId,
          readerIds,
          seoTitle,
          seoDescription,
        } = draft;
        next.live = {
          title,
          slug,
          description,
          summary,
          reportType,
          periodStart,
          periodEnd,
          visibility,
          bylineName,
          bylinePosition,
          fileId,
          readerIds: [...new Set([...readerIds, draft.authorId])],
          seoTitle,
          seoDescription,
          publishedAt: new Date().toISOString(),
        } as P;
      } else {
        const {
          title,
          slug,
          summary,
          body,
          richBody,
          category,
          bylineName,
          bylinePosition,
          coverImageId,
          seoTitle,
          seoDescription,
          authorName,
        } = draft;
        next.live = {
          title,
          slug,
          summary,
          body,
          ...(richBody ? { richBody } : {}),
          category: category ?? 'company-news',
          bylineName: bylineName || authorName,
          bylinePosition: bylinePosition || 'Long Wing Express',
          ...(coverImageId ? { coverImageId } : {}),
          seoTitle,
          seoDescription,
          authorName,
          readingMinutes: calculateReadingMinutes(body),
          publishedAt: new Date().toISOString(),
        } as P;
        next.liveMediaIds = richBody ? mediaIds(richBody) : [];
      }
      next.liveMediaIds = contentMediaIds(draft);
    }
  } else if (action === 'archive') {
    if (actor.role !== 'admin' || article.state === 'trashed')
      throw new WorkflowError(403, 'Only administrators can withdraw content.');
    next.state = 'archived';
    delete next.live;
    delete next.liveMediaIds;
  } else if (action === 'trash') {
    if (!writable || article.state === 'trashed')
      throw new WorkflowError(403, 'You cannot delete this record.');
    next.state = 'trashed';
    delete next.live;
    delete next.liveMediaIds;
    next.deletedAt = new Date();
    next.purgeAt = new Date(next.deletedAt.getTime() + 30 * 24 * 60 * 60 * 1000);
  } else if (action === 'restore') {
    if (!writable || !['trashed', 'archived'].includes(article.state))
      throw new WorkflowError(403, 'Only the author can restore this draft.');
    next.state = 'draft';
    delete next.deletedAt;
    delete next.purgeAt;
  }
  next.version++;
  next.updatedAt = new Date();
  next.history.push({
    action,
    actorId: actor._id,
    at: next.updatedAt,
    revision: structuredClone(next.draft) as Revision<T>,
    ...(comment ? { comment } : {}),
  });
  return next;
}
