import {
  plainText,
  type PublicTeam,
  type PublicCaseStudy,
  type PublicReport,
} from '@longwing/shared';
import type { SitePage } from '../../content/pages';
import { Heading } from '../../../shared/ui/Heading';
import { RichContent } from '../../../shared/ui/RichContent';
type Entry = PublicTeam | PublicCaseStudy | PublicReport;
export function PublishedEntries({ page }: { page: SitePage }) {
  const current = page.entryPage ?? 1;
  const entries =
    page.path === '/team'
      ? [...(page.entries ?? [])].sort((left, right) => {
          const leftOrder = 'displayOrder' in left ? left.displayOrder : Number.MAX_SAFE_INTEGER;
          const rightOrder = 'displayOrder' in right ? right.displayOrder : Number.MAX_SAFE_INTEGER;
          if (leftOrder !== rightOrder) return leftOrder - rightOrder;

          const leftName = 'name' in left ? left.name : '';
          const rightName = 'name' in right ? right.name : '';
          return leftName.localeCompare(rightName);
        })
      : page.entries;
  return (
    <>
      <div
        dir="ltr"
        className={`mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 ${page.path === '/team' ? 'lg:grid-cols-3' : ''}`}
      >
        {entries?.map((entry) => (
          <article key={entry.slug} className="border-t border-line py-6">
            {'portraitId' in entry && entry.portraitId && (
              <img
                className="mb-5 h-48 w-48 rounded-lg object-cover"
                src={`/api/v1/media/${entry.portraitId}`}
                alt={entry.name}
                loading="lazy"
              />
            )}
            <Heading level={2}>
              <a className="hover:text-brand" href={`${page.path}/${entry.slug}`}>
                {'name' in entry ? entry.name : entry.title}
              </a>
            </Heading>
            <p className="mt-4 text-muted">
              {'jobTitle' in entry
                ? entry.jobTitle
                : 'description' in entry
                  ? entry.description
                  : entry.summary}
            </p>
            <a className="nav-link mt-4" href={`${page.path}/${entry.slug}`}>
              View details →
            </a>
          </article>
        ))}
      </div>
      {!page.entries?.length && (
        <p className="mt-8 text-muted">
          {page.unavailable
            ? 'Content is temporarily unavailable.'
            : 'No approved entries have been published yet.'}
        </p>
      )}
      <nav className="mt-6 flex gap-4" aria-label="Library pages">
        {current > 1 && (
          <a className="button-secondary" href={`${page.path}?page=${current - 1}`}>
            Previous page
          </a>
        )}
        {current * 12 < (page.entryTotal ?? 0) && (
          <a className="button-secondary" href={`${page.path}?page=${current + 1}`}>
            Next page
          </a>
        )}
      </nav>
    </>
  );
}
export function PublishedEntry({ entry }: { entry: Entry }) {
  return (
    <article className={`mt-6 ${'biography' in entry ? 'max-w-none' : 'max-w-3xl'}`}>
      {'biography' in entry ? (
        <div
          className={
            entry.portraitId
              ? 'grid gap-7 lg:grid-cols-[minmax(16rem,0.8fr)_minmax(0,1.2fr)] lg:items-start lg:gap-12'
              : ''
          }
        >
          {entry.portraitId && (
            <img
              className="h-56 w-56 rounded-lg object-cover"
              src={`/api/v1/media/${entry.portraitId}`}
              alt={entry.name}
            />
          )}
          <div>
            <p className="mb-5 font-medium text-brand">{entry.jobTitle}</p>
            <RichContent
              className={
                plainText(entry.biography).trim().length >= 1000 ? 'team-biography-columns' : ''
              }
              document={entry.biography}
            />
            {entry.profileLink && (
              <a className="nav-link mt-5" href={entry.profileLink} rel="noopener noreferrer">
                Professional profile →
              </a>
            )}
          </div>
        </div>
      ) : 'challenge' in entry ? (
        <>
          <p className="text-muted">
            {entry.clientLabel} · {entry.region} · {entry.periodStart} – {entry.periodEnd}
          </p>
          <p className="mt-4 leading-relaxed">{entry.summary}</p>
          {(['challenge', 'approach', 'outcome'] as const).map((key) => (
            <section key={key} className="mt-8">
              <Heading>{key[0]!.toUpperCase() + key.slice(1)}</Heading>
              <RichContent document={entry[key]} />
            </section>
          ))}
        </>
      ) : (
        <>
          <p className="text-muted">
            {entry.reportType} report · {entry.periodStart} – {entry.periodEnd}
          </p>
          <p className="mt-2 text-sm text-muted">
            By {entry.bylineName} · {entry.bylinePosition}
          </p>
          <p className="mt-4">{entry.description}</p>
          <RichContent document={entry.summary} />
          {entry.externalUrl && (
            <a
              className="button-primary mt-6"
              href={entry.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open report <span className="sr-only">(external site, new tab)</span>
            </a>
          )}
          {entry.fileId && (
            <a className="button-primary mt-6" href={`/api/v1/report-files/${entry.fileId}`}>
              Download report
            </a>
          )}
        </>
      )}
      <p className="mt-8 text-xs text-muted">Published {entry.publishedAt.slice(0, 10)}</p>
    </article>
  );
}
