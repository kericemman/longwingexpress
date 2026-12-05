export * from './phone.js';
export * from './search.js';
import { z } from 'zod';
import { richDocumentSchema, plainText } from './rich-text.js';
export * from './rich-text.js';
export const appEnvironmentSchema = z.enum(['local', 'staging', 'production']);
export const errorCodeSchema = z.enum([
  'NOT_FOUND',
  'UNAUTHORIZED',
  'FORBIDDEN',
  'CONFLICT',
  'VALIDATION_ERROR',
  'RATE_LIMITED',
  'INTERNAL_ERROR',
  'NOT_READY',
]);
export const apiErrorSchema = z.object({
  error: z.object({ code: errorCodeSchema, message: z.string(), requestId: z.string().uuid() }),
});
export const healthSchema = z.object({
  status: z.enum(['ok', 'not_ready']),
  service: z.literal('long-wing-platform'),
  scope: z.enum(['application-runtime', 'application-readiness']),
  requestId: z.string().uuid(),
});
export type AppEnvironment = z.infer<typeof appEnvironmentSchema>;
export type ApiError = z.infer<typeof apiErrorSchema>;
export const publicationStateSchema = z.enum([
  'draft',
  'in_review',
  'approved',
  'scheduled',
  'published',
  'archived',
]);
export const reportVisibilitySchema = z.enum(['private', 'public']);
export const headingClassName = 'text-xl md:text-2xl lg:text-3xl';
export const articleInputSchema = z
  .object({
    title: z.string().trim().min(3).max(120),
    slug: z
      .string()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
      .max(100),
    summary: z.string().trim().min(20).max(300),
    category: z
      .enum([
        'air-freight',
        'aviation',
        'cargo-logistics',
        'industry-insights',
        'company-news',
        'operations-compliance',
      ])
      .default('company-news'),
    bylineName: z.string().trim().min(2).max(120),
    bylinePosition: z.string().trim().min(2).max(120),
    coverImageId: z.string().uuid().optional(),
    body: z.string().trim().min(40).max(40000),
    richBody: richDocumentSchema.optional(),
    seoTitle: z.string().trim().min(3).max(70),
    seoDescription: z.string().trim().min(20).max(160),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.richBody && plainText(data.richBody).trim().length < 40)
      ctx.addIssue({
        code: 'custom',
        path: ['richBody'],
        message: 'Write at least 40 characters of article text.',
      });
  });
export type ArticleInput = z.infer<typeof articleInputSchema>;
export type PublicArticle = ArticleInput & {
  authorName: string;
  readingMinutes: number;
  publishedAt: string;
};
export const articleCategoryLabels: Record<ArticleInput['category'], string> = {
  'air-freight': 'Air Freight',
  aviation: 'Aviation',
  'cargo-logistics': 'Cargo & Logistics',
  'industry-insights': 'Industry Insights',
  'company-news': 'Company News',
  'operations-compliance': 'Operations & Compliance',
};
export function calculateReadingMinutes(value: string): number {
  const words = value.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export const statisticInputSchema = z
  .object({
    label: z.string().trim().min(3).max(120),
    slug: z
      .string()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
      .max(100),
    value: z.string().regex(/^-?\d{1,12}(?:\.\d{1,8})?$/),
    unit: z.string().trim().min(1).max(30),
    periodStart: z.iso.date(),
    periodEnd: z.iso.date(),
    sourceLabel: z.string().trim().min(3).max(200),
    sourceReference: z.string().trim().min(5).max(2000),
    calculationMethod: z.string().trim().min(5).max(2000),
    decimalPlaces: z.number().int().min(0).max(4),
    qualifier: z.string().trim().min(3).max(400),
    placement: z.enum(['statistics', 'home', 'about', 'freight']),
    displayOrder: z.number().int().min(0).max(10000),
    notes: richDocumentSchema.optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.periodEnd < data.periodStart)
      ctx.addIssue({
        code: 'custom',
        path: ['periodEnd'],
        message: 'End date must be on or after the start date.',
      });
  });
export type StatisticInput = z.infer<typeof statisticInputSchema>;
export type PublicStatistic = Omit<
  StatisticInput,
  'sourceReference' | 'calculationMethod' | 'notes'
> & { publishedAt: string };
export type StaffRole = 'editor' | 'approver' | 'admin';
export function formatStatisticValue(value: string, places: number): string {
  const [whole, part = ''] = value.replace(/^-/, '').split('.');
  const scale = 10n ** BigInt(places);
  let magnitude = BigInt(`${whole}${part.padEnd(places, '0').slice(0, places)}`);
  if ((part[places] ?? '0') >= '5') magnitude++;
  const integer = new Intl.NumberFormat('en-KE').format(magnitude / scale);
  const fraction = places ? `.${(magnitude % scale).toString().padStart(places, '0')}` : '';
  return `${value.startsWith('-') && magnitude !== 0n ? '-' : ''}${integer}${fraction}`;
}
const slugSchema = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .max(100);
const evidenceSchema = z.string().trim().max(4000).default('');
const richParagraph = (min: number) =>
  richDocumentSchema.refine(
    (doc) => plainText(doc).trim().length >= min,
    `Write at least ${min} characters.`,
  );
const seoFields = {
  seoTitle: z.string().trim().min(3).max(70),
  seoDescription: z.string().trim().min(20).max(160),
};
export const teamInputSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    slug: slugSchema,
    jobTitle: z.string().trim().min(2).max(120),
    biography: richDocumentSchema,
    portraitId: z.string().uuid().optional(),
    profileLink: z
      .string()
      .max(1000)
      .refine((value) => !value || safeLinkForSchema(value), 'Use a safe HTTPS profile link.')
      .default(''),
    displayOrder: z.number().int().min(0).max(10000),
    consentConfirmed: z.boolean().default(false),
    consentEvidence: evidenceSchema,
    ...seoFields,
  })
  .strict();
function safeLinkForSchema(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
}
export const caseStudyInputSchema = z
  .object({
    title: z.string().trim().min(3).max(120),
    slug: slugSchema,
    summary: z.string().trim().min(20).max(300),
    clientDisclosure: z.enum(['anonymous', 'named']).default('anonymous'),
    clientLabel: z.string().trim().min(3).max(120),
    internalClientName: z.string().trim().max(200).default(''),
    service: z.enum([
      'air-freight',
      'air-charter',
      'gsa',
      'flight-support',
      'aircraft-leasing',
      'consultancy',
    ]),
    region: z.string().trim().min(2).max(120),
    periodStart: z.iso.date(),
    periodEnd: z.iso.date(),
    challenge: richParagraph(40),
    approach: richParagraph(40),
    outcome: richParagraph(40),
    permissionConfirmed: z.boolean().default(false),
    permissionEvidence: evidenceSchema,
    resultEvidence: evidenceSchema,
    ...seoFields,
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.periodEnd < data.periodStart)
      ctx.addIssue({
        code: 'custom',
        path: ['periodEnd'],
        message: 'End date must be on or after the start date.',
      });
    if (data.clientDisclosure === 'anonymous' && data.internalClientName.trim().length >= 3) {
      const name = data.internalClientName.trim().toLowerCase();
      const text = [
        data.title,
        data.summary,
        data.clientLabel,
        data.seoTitle,
        data.seoDescription,
        data.region,
        JSON.stringify(data.challenge),
        JSON.stringify(data.approach),
        JSON.stringify(data.outcome),
      ]
        .join(' ')
        .toLowerCase();
      if (text.includes(name))
        ctx.addIssue({
          code: 'custom',
          path: ['internalClientName'],
          message: 'Remove the confidential client name from public-facing text.',
        });
    }
  });
export const reportInputSchema = z
  .object({
    title: z.string().trim().min(3).max(120),
    slug: slugSchema,
    description: z.string().trim().min(20).max(300),
    summary: richParagraph(40),
    reportType: z.enum(['company', 'operational', 'financial', 'other']),
    periodStart: z.iso.date(),
    periodEnd: z.iso.date(),
    visibility: z.enum(['private', 'public']).default('private'),
    bylineName: z.string().trim().min(2).max(120),
    bylinePosition: z.string().trim().min(2).max(120),
    fileId: z.string().uuid().optional(),
    externalUrl: z
      .string()
      .url()
      .max(2000)
      .refine((value) => {
        const url = new URL(value);
        return (
          url.protocol === 'https:' && !url.username && !url.password && !url.search && !url.hash
        );
      }, 'Use a permanent HTTPS link without credentials, query strings or fragments.')
      .optional(),
    readerIds: z
      .array(z.string().uuid())
      .max(50)
      .default([])
      .refine((ids) => new Set(ids).size === ids.length, 'Choose each reader once.'),
    rightsConfirmed: z.boolean().default(false),
    redactionConfirmed: z.boolean().default(false),
    approvalEvidence: evidenceSchema,
    ...seoFields,
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.externalUrl && (data.visibility !== 'public' || data.fileId))
      ctx.addIssue({
        code: 'custom',
        path: ['externalUrl'],
        message: 'External links are allowed only for public reports, instead of an uploaded file.',
      });
    if (data.periodEnd < data.periodStart)
      ctx.addIssue({
        code: 'custom',
        path: ['periodEnd'],
        message: 'End date must be on or after the start date.',
      });
  });
export const partnerInputSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    slug: slugSchema,
    relationshipCategory: z.enum(['client', 'operational-collaborator', 'airline-appointment']),
    website: z
      .string()
      .max(1000)
      .refine((value) => !value || safeLinkForSchema(value), 'Use a safe HTTPS website link.')
      .default(''),
    logoId: z.string().uuid(),
    displayOrder: z.number().int().min(0).max(10000),
  })
  .strict();
export const testimonialInputSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    slug: slugSchema,
    email: z.email().max(254),
    title: z.string().trim().min(2).max(160),
    testimonial: z.string().trim().min(20).max(1200),
    imageId: z.string().uuid().optional(),
    publicationApproved: z.boolean(),
    mailingListConsent: z.boolean().default(false),
    displayOrder: z.number().int().min(0).max(10000).default(0),
  })
  .strict();
export type TeamInput = z.infer<typeof teamInputSchema>;
export type CaseStudyInput = z.infer<typeof caseStudyInputSchema>;
export type ReportInput = z.infer<typeof reportInputSchema>;
export type PartnerInput = z.infer<typeof partnerInputSchema>;
export type TestimonialInput = z.infer<typeof testimonialInputSchema>;
export type PublicTeam = Omit<TeamInput, 'consentConfirmed' | 'consentEvidence'> & {
  publishedAt: string;
};
export type PublicCaseStudy = Omit<
  CaseStudyInput,
  'internalClientName' | 'permissionConfirmed' | 'permissionEvidence' | 'resultEvidence'
> & { publishedAt: string };
export type ReportLive = Omit<
  ReportInput,
  'rightsConfirmed' | 'redactionConfirmed' | 'approvalEvidence'
> & { publishedAt: string };
export type PublicReport = Omit<ReportLive, 'readerIds'>;
export type PublicPartner = PartnerInput & { publishedAt: string };
export type PublicTestimonial = Omit<
  TestimonialInput,
  'email' | 'publicationApproved' | 'mailingListConsent'
> & { publishedAt: string };
export const contentSchemas = {
  articles: articleInputSchema,
  statistics: statisticInputSchema,
  team: teamInputSchema,
  'case-studies': caseStudyInputSchema,
  reports: reportInputSchema,
  partners: partnerInputSchema,
  testimonials: testimonialInputSchema,
};
export type ContentModule = keyof typeof contentSchemas;
export type ContentInput =
  | ArticleInput
  | StatisticInput
  | TeamInput
  | CaseStudyInput
  | ReportInput
  | PartnerInput
  | TestimonialInput;
export type ContentLive =
  | PublicArticle
  | PublicStatistic
  | PublicTeam
  | PublicCaseStudy
  | ReportLive
  | PublicPartner
  | PublicTestimonial;
export function contentRichDocuments(input: ContentInput) {
  if ('biography' in input) return [input.biography];
  if ('challenge' in input) return [input.challenge, input.approach, input.outcome];
  if ('visibility' in input) return [input.summary];
  if ('label' in input) return input.notes ? [input.notes] : [];
  return 'richBody' in input && input.richBody ? [input.richBody] : [];
}
export function contentMediaIds(input: ContentInput): string[] {
  return [
    ...new Set([
      ...contentRichDocuments(input).flatMap((doc) => mediaIdsForInput(doc)),
      ...('portraitId' in input && input.portraitId ? [input.portraitId] : []),
      ...('logoId' in input && input.logoId ? [input.logoId] : []),
      ...('imageId' in input && input.imageId ? [input.imageId] : []),
      ...('coverImageId' in input && input.coverImageId ? [input.coverImageId] : []),
    ]),
  ];
}
import { mediaIds as mediaIdsForInput } from './rich-text.js';
export function publicReportSnapshot(report: ReportLive): PublicReport {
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
    externalUrl,
    seoTitle,
    seoDescription,
    publishedAt,
  } = report;
  return {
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
    ...(fileId ? { fileId } : {}),
    ...(externalUrl ? { externalUrl } : {}),
    seoTitle,
    seoDescription,
    publishedAt,
  };
}

export { slugFromTitle } from './slug.js';

export * from './enquiries.js';
