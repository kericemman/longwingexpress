import assert from 'node:assert/strict';
import test from 'node:test';
import { articleInputSchema } from '@longwing/shared';
import type { Article, EditorialRecord } from '../src/platform/store.js';
import { canReadReportDraft } from '../src/platform/access.js';
import { transition, WorkflowError } from '../src/platform/workflow.js';

const input = articleInputSchema.parse({
  title: 'Cargo planning update',
  slug: 'cargo-planning-update',
  summary: 'A clear summary of the shipment planning update for Long Wing customers.',
  category: 'company-news',
  bylineName: 'Long Wing Editorial',
  bylinePosition: 'Editorial',
  body: 'This article explains how teams can prepare shipment information before making an enquiry.',
  seoTitle: 'Cargo planning update | Long Wing Express',
  seoDescription: 'A practical update for customers preparing cargo shipment information.',
});
const author = {
  _id: 'author-admin',
  email: 'author@example.test',
  name: 'Author Admin',
  role: 'admin' as const,
  passwordHash: 'unused',
  disabled: false,
};
const reviewer = {
  _id: 'reviewer-admin',
  email: 'reviewer@example.test',
  name: 'Reviewer Admin',
  role: 'admin' as const,
  passwordHash: 'unused',
  disabled: false,
};
const draft: Article = {
  _id: '11111111-1111-4111-8111-111111111111',
  version: 1,
  draft: { ...input, authorId: author._id, authorName: author.name, revision: 1 },
  state: 'draft',
  updatedAt: new Date('2026-01-01T00:00:00Z'),
  history: [],
};

test('author cannot approve their own draft or submitted revision', () => {
  assert.throws(() => transition(draft, author, 'publish'), WorkflowError);
  const submitted = transition(draft, author, 'submit');
  submitted.reviewOwnerId = reviewer._id;
  assert.throws(() => transition(submitted, author, 'publish'), WorkflowError);
});

test('only the assigned administrator can publish an in-review revision', () => {
  const submitted = transition(draft, author, 'submit');
  submitted.reviewOwnerId = reviewer._id;
  assert.throws(
    () => transition(submitted, { ...reviewer, _id: 'other-admin' }, 'publish'),
    WorkflowError,
  );
  assert.equal(transition(submitted, reviewer, 'publish').state, 'published');
});

test('private report drafts are scoped to the author and assigned reviewer', () => {
  const privateReport = {
    draft: { authorId: author._id, visibility: 'private' },
    reviewOwnerId: reviewer._id,
    live: { visibility: 'private', readerIds: ['reader-admin'] },
  } as unknown as EditorialRecord;
  const reader = { ...reviewer, _id: 'reader-admin' };
  const unrelatedAdmin = { ...reviewer, _id: 'unrelated-admin' };
  assert.equal(canReadReportDraft(privateReport, author), true);
  assert.equal(canReadReportDraft(privateReport, reviewer), true);
  assert.equal(canReadReportDraft(privateReport, reader), true);
  assert.equal(canReadReportDraft(privateReport, unrelatedAdmin), false);
});
