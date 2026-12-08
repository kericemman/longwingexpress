import type { SearchResults } from '@longwing/shared';
import type {
  PublicArticle,
  PublicStatistic,
  PublicTeam,
  PublicCaseStudy,
  PublicReport,
  PublicPartner,
  PublicTestimonial,
} from '@longwing/shared';
import { renderToString } from 'react-dom/server';
import { Admin, adminModule } from './admin/Admin';
import { App } from './public/App';
import { structuredData } from './public/content/structured-data';
import { resolvePage, type EnquiryOptions } from './public/content/pages';
function escape(value: string) {
  return value.replace(
    /[&<>"']/g,
    (char) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] as string,
  );
}
export function render(
  url: string,
  origin: string,
  content?: {
    search?: SearchResults;
    searchInvalid?: boolean;
    items?: PublicArticle[];
    total?: number;
    page?: number;
    article?: PublicArticle;
    unavailable?: boolean;
    statistics?: PublicStatistic[];
    performanceReportPath?: string;
    partners?: PublicPartner[];
    testimonials?: PublicTestimonial[];
    entries?: (PublicTeam | PublicCaseStudy | PublicReport)[];
    entry?: PublicTeam | PublicCaseStudy | PublicReport | null;
    entryTotal?: number;
    entryPage?: number;
    enquiryOptions?: EnquiryOptions;
  },
) {
  let page = resolvePage(url);
  if (content?.enquiryOptions) page = { ...page, enquiryOptions: content.enquiryOptions };
  if (page.kind === 'search')
    page = {
      ...page,
      search: content?.search,
      searchInvalid: content?.searchInvalid,
      unavailable: content?.unavailable,
      status: content?.searchInvalid ? 400 : content?.unavailable ? 503 : 200,
    };
  if (content?.statistics)
    page = {
      ...page,
      statistics: content.statistics,
      performanceReportPath: content.performanceReportPath,
    };
  if (page.kind === 'home' && content?.partners) page = { ...page, partners: content.partners };
  if (page.kind === 'home' && content?.testimonials)
    page = { ...page, testimonials: content.testimonials };
  if (page.kind === 'home' && content?.items)
    page = {
      ...page,
      articles: content.items.slice(0, 3),
    };
  if (page.path === '/statistics' && content?.unavailable)
    page = { ...page, unavailable: true, status: 503 };
  if (page.path === '/articles')
    page = {
      ...page,
      articles: content?.items ?? [],
      articlePage: content?.page ?? 1,
      articleTotal: content?.total ?? 0,
      unavailable: content?.unavailable,
      status: content?.unavailable ? 503 : 200,
    };
  if (/^\/articles\/[a-z0-9-]+$/.test(page.path) && content?.article) {
    const article = content.article;
    page = {
      ...page,
      kind: 'article',
      status: 200,
      title: article.title,
      seoTitle: article.seoTitle,
      description: article.seoDescription,
      article,
      paragraphs: article.body.split(/\n\s*\n/),
    };
  } else if (/^\/articles\//.test(page.path) && content?.unavailable)
    page = { ...page, status: 503, title: 'Articles temporarily unavailable' };

  if (/^\/(team|case-studies|reports)$/.test(page.path))
    page = {
      ...page,
      entries: content?.entries ?? [],
      entryPage: content?.entryPage ?? 1,
      entryTotal: content?.entryTotal ?? 0,
      unavailable: content?.unavailable,
      status: content?.unavailable ? 503 : 200,
    };
  if (/^\/(team|case-studies|reports)\/[a-z0-9-]+$/.test(page.path)) {
    if (content?.entry) {
      const entry = content.entry;
      page = {
        ...page,
        kind: 'entry',
        status: 200,
        title: 'name' in entry ? entry.name : entry.title,
        seoTitle: entry.seoTitle,
        description: entry.seoDescription,
        entry,
        paragraphs: [],
      };
    } else if (content?.unavailable)
      page = { ...page, status: 503, title: 'Content temporarily unavailable' };
  }
  const canonical = new URL(
    page.path +
      ((page.articlePage ?? page.entryPage ?? 1) > 1
        ? `?page=${page.articlePage ?? page.entryPage}`
        : ''),
    origin,
  ).href;
  const robots =
    page.status !== 200 ||
    ['admin', 'search', 'testimonial', 'testimonial-consent', 'testimonial-terms'].includes(
      page.kind,
    )
      ? 'noindex, follow'
      : 'index, follow';
  return {
    html: renderToString(
      page.kind === 'admin' ? (
        <Admin
          module={adminModule(page.path)}
          view={
            page.path === '/admin' || page.path === '/admin/dashboard'
              ? 'overview'
              : page.path === '/admin/profile'
                ? 'profile'
                : page.path === '/admin/enquiries'
                  ? 'enquiries'
                  : 'content'
          }
        />
      ) : (
        <App page={page} />
      ),
    ),
    head: `<title>${escape(page.seoTitle)}</title><meta name="description" content="${escape(page.description)}"><link rel="canonical" href="${escape(canonical)}"><meta name="robots" content="${robots}"><meta property="og:title" content="${escape(page.seoTitle)}"><meta property="og:description" content="${escape(page.description)}"><meta property="og:url" content="${escape(canonical)}"><meta property="og:type" content="${page.kind === 'article' ? 'article' : 'website'}">${structuredData(page, origin, canonical)}`,
    initialData: page,
    status: page.status,
  };
}
