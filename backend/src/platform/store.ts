import { publicReportSnapshot } from '@longwing/shared';
import { MongoClient, type Db } from 'mongodb';
import type {
  ArticleInput,
  PublicArticle,
  StatisticInput,
  PublicStatistic,
  StaffRole,
  TeamInput,
  PublicTeam,
  CaseStudyInput,
  PublicCaseStudy,
  ReportInput,
  ReportLive,
  PartnerInput,
  PublicPartner,
  TestimonialInput,
  PublicTestimonial,
  ContentModule,
  ContentInput,
  ContentLive,
} from '@longwing/shared';
import type { EnquiryRecord, EmailEvent } from './enquiries.js';
export type Subscriber = {
  _id: string;
  email: string;
  name: string;
  status: 'active' | 'unsubscribed';
  consentedAt: Date;
  sourcePath: string;
  privacyVersion: string;
  unsubscribeToken: string;
  updatedAt: Date;
};
export type MailingJob = {
  _id: string;
  kind: 'confirmation' | 'article';
  to: string;
  from: string;
  subscriberId: string;
  status: 'queued' | 'processing' | 'retry' | 'sent' | 'attention' | 'blocked';
  attempts: number;
  nextAttemptAt: Date;
  subject: string;
  title: string;
  summary: string;
  url: string;
  createdAt: Date;
};
export type Staff = {
  _id: string;
  email: string;
  name: string;
  role: StaffRole;
  passwordHash: string;
  managementVersion?: number;
  accountHistory?: { action: string; actorId: string; at: Date }[];
  disabled: boolean;
  permissions?: { enquiriesHandle?: boolean };
};
export type Session = {
  _id: string;
  userId: string;
  csrf: string;
  expiresAt: Date;
  lastActivityAt?: Date;
};
export type Revision<T = ArticleInput> = T & {
  authorId: string;
  authorName: string;
  revision: number;
};
export type ContentRecord<T, P> = {
  _id: string;
  version: number;
  draft: Revision<T>;
  state: 'draft' | 'in_review' | 'published' | 'archived' | 'trashed';
  live?: P;
  liveMediaIds?: string[];
  draftMediaIds?: string[];
  reviewOwnerId?: string;
  deletedAt?: Date;
  purgeAt?: Date;
  updatedAt: Date;
  history: { action: string; actorId: string; at: Date; revision: Revision<T>; comment?: string }[];
};
export type Article = ContentRecord<ArticleInput, PublicArticle>;
export type Statistic = ContentRecord<StatisticInput, PublicStatistic>;
export type TeamMember = ContentRecord<TeamInput, PublicTeam>;
export type CaseStudy = ContentRecord<CaseStudyInput, PublicCaseStudy>;
export type Report = ContentRecord<ReportInput, ReportLive>;
export type Partner = ContentRecord<PartnerInput, PublicPartner>;
export type Testimonial = ContentRecord<TestimonialInput, PublicTestimonial>;
export type TestimonialInvite = {
  _id: string;
  tokenHash: string;
  createdBy: string;
  createdAt: Date;
  expiresAt: Date;
  usedAt?: Date;
  testimonialId?: string;
};
export type ReportFile = {
  _id: string;
  ownerId: string;
  publicId: string;
  classification: 'private' | 'public';
  format?: 'pdf' | 'docx';
  sha256: string;
  source: string;
  creator: string;
  licenceEvidence: string;
  createdAt: Date;
};
export type EditorialRecord = ContentRecord<ContentInput, ContentLive>;
export type MediaAsset = {
  scope?: 'editorial' | 'private-report' | 'private-enquiry';
  enquiryExpiresAt?: Date;
  _id: string;
  ownerId: string;
  alt: string;
  source: string;
  creator: string;
  licenceEvidence: string;
  permissionConfirmed: true;
  createdAt: Date;
  provider: 'cloudinary' | 'external';
  publicId?: string;
  url?: string;
};
export class PlatformStore {
  constructor(readonly db: Db) {}
  get users() {
    return this.db.collection<Staff>('staff');
  }
  get sessions() {
    return this.db.collection<Session>('sessions');
  }
  get articles() {
    return this.db.collection<Article>('articles');
  }
  get statistics() {
    return this.db.collection<Statistic>('statistics');
  }
  content(module: ContentModule) {
    return this.db.collection<EditorialRecord>(module);
  }
  get team() {
    return this.db.collection<TeamMember>('team');
  }
  get caseStudies() {
    return this.db.collection<CaseStudy>('case-studies');
  }
  get reports() {
    return this.db.collection<Report>('reports');
  }
  get partners() {
    return this.db.collection<Partner>('partners');
  }
  get testimonials() {
    return this.db.collection<Testimonial>('testimonials');
  }
  get testimonialInvites() {
    return this.db.collection<TestimonialInvite>('testimonial-invites');
  }
  get reportFiles() {
    return this.db.collection<ReportFile>('report-files');
  }
  get companyProfile() {
    return this.db.collection<{
      _id: 'company-profile';
      fileId: string;
      updatedAt: Date;
      updatedBy: string;
    }>('site-settings');
  }
  get enquiries() {
    return this.db.collection<EnquiryRecord>('enquiries');
  }
  get emailEvents() {
    return this.db.collection<EmailEvent>('email-events');
  }
  get subscribers() {
    return this.db.collection<Subscriber>('subscribers');
  }
  get mailingJobs() {
    return this.db.collection<MailingJob>('mailing-jobs');
  }
  async publicLibrary(module: 'team' | 'case-studies' | 'reports', page = 1) {
    const filter = {
      live: { $exists: true },
      ...(module === 'reports' ? { 'live.visibility': 'public' } : {}),
    };
    const collection = this.content(module);
    const [rows, total] = await Promise.all([
      collection
        .find(filter, { projection: { live: 1 } })
        .sort(
          module === 'team'
            ? { 'live.displayOrder': 1, 'live.name': 1 }
            : { 'live.publishedAt': -1 },
        )
        .skip((page - 1) * 12)
        .limit(12)
        .toArray(),
      collection.countDocuments(filter),
    ]);
    return {
      items: rows.map((row) =>
        module === 'reports' ? publicReportSnapshot(row.live as ReportLive) : row.live!,
      ),
      total,
      page,
    };
  }
  async publicEntry(module: 'team' | 'case-studies' | 'reports', slug: string) {
    const live = (
      await this.content(module).findOne(
        { 'live.slug': slug, ...(module === 'reports' ? { 'live.visibility': 'public' } : {}) },
        { projection: { live: 1 } },
      )
    )?.live;
    return live && module === 'reports' ? publicReportSnapshot(live as ReportLive) : live;
  }
  get media() {
    return this.db.collection<MediaAsset>('media');
  }
  async publicPerformanceReportPath() {
    const report = await this.reports.findOne(
      {
        'live.visibility': 'public',
        'live.periodStart': '2023-01-01',
        'live.periodEnd': '2025-12-31',
        'live.title': { $regex: 'performance', $options: 'i' },
        $or: [{ 'live.fileId': { $exists: true } }, { 'live.externalUrl': { $exists: true } }],
      },
      { projection: { 'live.slug': 1 }, sort: { 'live.publishedAt': -1 } },
    );
    return report?.live?.slug ? `/reports/${report.live.slug}` : undefined;
  }
  async publicStatistics(placement?: string) {
    const filter = {
      live: { $exists: true },
      ...(placement ? { 'live.placement': placement } : {}),
    };
    const rows = await this.statistics
      .find(filter, { projection: { live: 1 } })
      .sort({ 'live.displayOrder': 1, 'live.publishedAt': -1 })
      .limit(200)
      .toArray();
    return rows.map((row) => row.live!);
  }
  async publicPartners() {
    const rows = await this.partners
      .find({ live: { $exists: true } }, { projection: { live: 1 } })
      .sort({ 'live.displayOrder': 1, 'live.name': 1 })
      .limit(100)
      .toArray();
    return rows.map((row) => row.live!);
  }
  async publicTestimonials() {
    const rows = await this.testimonials
      .find({ live: { $exists: true } }, { projection: { live: 1 } })
      .sort({ 'live.displayOrder': 1, 'live.publishedAt': -1 })
      .limit(30)
      .toArray();
    return rows.map((row) => row.live!);
  }
  async indexes() {
    await this.enquiries.createIndexes([
      { key: { submissionId: 1 }, unique: true },
      { key: { reference: 1 }, unique: true },
      { key: { createdAt: -1 } },
      { key: { expiresAt: 1 }, expireAfterSeconds: 0 },
      { key: { 'jobs.providerId': 1 } },
      { key: { 'jobs.nextAttemptAt': 1 } },
    ]);
    await this.emailEvents.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
    await this.subscribers.createIndex({ email: 1 }, { unique: true });
    await this.subscribers.createIndex({ status: 1, consentedAt: -1 });
    await this.subscribers.createIndex({ unsubscribeToken: 1 }, { unique: true });
    await this.mailingJobs.createIndex({ status: 1, nextAttemptAt: 1 });
    await this.users.createIndex({ email: 1 }, { unique: true });
    await this.sessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
    await this.articles.createIndex({ 'draft.slug': 1 }, { unique: true });
    await this.articles.createIndex(
      { 'live.slug': 1 },
      { unique: true, partialFilterExpression: { 'live.slug': { $type: 'string' } } },
    );
    await this.articles.createIndex({ updatedAt: -1 });
    const retentionStart = new Date();
    await this.articles.updateMany(
      { state: 'trashed', purgeAt: { $exists: false } },
      {
        $set: {
          deletedAt: retentionStart,
          purgeAt: new Date(retentionStart.getTime() + 30 * 24 * 60 * 60 * 1000),
        },
      },
    );
    await this.articles.createIndex({ purgeAt: 1 }, { expireAfterSeconds: 0 });
    await this.statistics.createIndex({ 'draft.slug': 1 }, { unique: true });
    await this.statistics.createIndex({ updatedAt: -1 });
    await this.statistics.updateMany(
      { state: 'trashed', purgeAt: { $exists: false } },
      {
        $set: {
          deletedAt: retentionStart,
          purgeAt: new Date(retentionStart.getTime() + 30 * 86400000),
        },
      },
    );
    await this.statistics.createIndex({ purgeAt: 1 }, { expireAfterSeconds: 0 });
    await this.media.createIndex({ ownerId: 1, createdAt: -1 });
    for (const module of ['team', 'case-studies', 'reports', 'partners', 'testimonials'] as const) {
      await this.content(module).createIndex({ 'draft.slug': 1 }, { unique: true });
      await this.content(module).createIndex({ updatedAt: -1 });
      await this.content(module).updateMany(
        { state: 'trashed', purgeAt: { $exists: false } },
        {
          $set: {
            deletedAt: retentionStart,
            purgeAt: new Date(retentionStart.getTime() + 30 * 86400000),
          },
        },
      );
      await this.content(module).createIndex({ purgeAt: 1 }, { expireAfterSeconds: 0 });
    }
    await this.testimonialInvites.createIndex({ tokenHash: 1 }, { unique: true });
    await this.testimonialInvites.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
    await this.reportFiles.createIndex({ sha256: 1, classification: 1 });
  }
  async publicArticles(page = 1) {
    const filter = { state: 'published' as const, live: { $exists: true } };
    const [rows, total] = await Promise.all([
      this.articles
        .find(filter, { projection: { live: 1 } })
        .sort({ 'live.publishedAt': -1 })
        .skip((page - 1) * 12)
        .limit(12)
        .toArray(),
      this.articles.countDocuments(filter),
    ]);
    return { items: rows.map((row) => row.live!), total, page };
  }
  async publicArticle(slug: string) {
    return (
      await this.articles.findOne(
        { state: 'published', 'live.slug': slug },
        { projection: { live: 1 } },
      )
    )?.live;
  }
}
export async function connectPlatform(uri: string, database: string) {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000, maxPoolSize: 10 });
  try {
    await client.connect();
    const store = new PlatformStore(client.db(database));
    await store.db.command({ ping: 1 });
    await store.indexes();
    return { client, store };
  } catch {
    await client.close();
    throw new Error(
      'Database connection unavailable. Check MongoDB credentials, network access and database permissions.',
    );
  }
}
