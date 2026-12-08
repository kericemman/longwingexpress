import { type PublicTeam, type PublicCaseStudy, type PublicReport } from '@longwing/shared';
import { LinkedinLogo } from '@phosphor-icons/react';
import { ArrowLeft, ArrowUpRight, BriefcaseBusiness, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import type { SitePage } from '../../content/pages';
import { Heading } from '../../../shared/ui/Heading';
import { plainText } from '@longwing/shared';
import { RichContent } from '../../../shared/ui/RichContent';
type Entry = PublicTeam | PublicCaseStudy | PublicReport;
function TeamCard({ entry }: { entry: PublicTeam }) {
  const [imageFailed, setImageFailed] = useState(false);
  return (
    <a className="team-card" href={`/team/${entry.slug}`}>
      <span className="team-card-media">
        {entry.portraitId && !imageFailed ? (
          <img
            src={`/api/v1/media/${entry.portraitId}`}
            alt={entry.name}
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <span className="team-photo-fallback" aria-hidden="true">
            Long Wing Express
          </span>
        )}
        <span className="team-card-indicator" aria-hidden="true">
          <ArrowUpRight className="team-icon" size={18} strokeWidth={1.8} />
        </span>
        <span className="sr-only">View profile</span>
      </span>
      <span className="team-card-copy">
        <Heading level={2} className="team-card-name">
          {entry.name}
        </Heading>
        <span className="team-card-title">
          <BriefcaseBusiness
            className="team-icon team-role-icon"
            size={15}
            strokeWidth={1.8}
            aria-hidden="true"
          />
          {entry.jobTitle}
        </span>
      </span>
    </a>
  );
}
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
      {page.path === '/team' ? (
        <ul className="team-grid mt-7" dir="ltr" aria-label="Long Wing Express team members">
          {entries
            ?.filter((entry): entry is PublicTeam => 'jobTitle' in entry)
            .map((entry) => (
              <li key={entry.slug}>
                <TeamCard entry={entry} />
              </li>
            ))}
        </ul>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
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
              <a className="nav-link mt-4 team-action-link" href={`${page.path}/${entry.slug}`}>
                View details{' '}
                <ArrowUpRight
                  className="team-icon"
                  size={16}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              </a>
            </article>
          ))}
        </div>
      )}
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
export function PublishedEntry({
  entry,
  otherEntries = [],
}: {
  entry: Entry;
  otherEntries?: Entry[];
}) {
  const [portraitFailed, setPortraitFailed] = useState(false);
  const longBiography = 'biography' in entry && plainText(entry.biography).trim().length >= 1000;
  return (
    <article className={`mt-6 ${'biography' in entry ? 'team-profile' : 'max-w-3xl'}`}>
      {'biography' in entry ? (
        <>
          <a className="team-back-link" href="/team">
            <ArrowLeft className="team-icon" size={17} strokeWidth={1.8} aria-hidden="true" />
            Back to the team
          </a>
          <div className="team-profile-photo">
            {entry.portraitId && !portraitFailed ? (
              <img
                src={`/api/v1/media/${entry.portraitId}`}
                alt={entry.name}
                onError={() => setPortraitFailed(true)}
              />
            ) : (
              <span className="team-photo-fallback" aria-hidden="true">
                Long Wing Express
              </span>
            )}
          </div>
          <div className="team-profile-heading">
            <p className="eyebrow">LONG WING EXPRESS TEAM</p>
            <Heading level={1} className="team-profile-name mt-3">
              {entry.name}
            </Heading>
            <p className="team-profile-job">
              <BriefcaseBusiness
                className="team-icon team-role-icon"
                size={17}
                strokeWidth={1.8}
                aria-hidden="true"
              />
              {entry.jobTitle}
            </p>
            {entry.profileLink && (
              <a
                className="team-profile-link"
                href={entry.profileLink}
                rel="noopener noreferrer"
                target="_blank"
              >
                {/^https:\/\/(?:www\.)?linkedin\.com\//iu.test(entry.profileLink) ? (
                  <LinkedinLogo className="team-icon" size={17} aria-hidden="true" />
                ) : (
                  <ExternalLink
                    className="team-icon"
                    size={16}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                )}
                Professional profile <span className="sr-only">(opens in a new tab)</span>
              </a>
            )}
          </div>
          <section className="team-biography" aria-labelledby="team-biography-title">
            <Heading level={2} id="team-biography-title" className="team-biography-label">
              Professional background
            </Heading>
            <RichContent
              className={longBiography ? 'team-biography-columns' : ''}
              document={entry.biography}
            />
          </section>
          {!!otherEntries.filter(
            (candidate) => 'biography' in candidate && candidate.slug !== entry.slug,
          ).length && (
            <section className="team-other-members" aria-labelledby="team-other-title">
              <Heading id="team-other-title" className="team-other-heading">
                Meet the team
              </Heading>
              <ul className="team-other-grid">
                {otherEntries
                  .filter(
                    (candidate): candidate is PublicTeam =>
                      'biography' in candidate && candidate.slug !== entry.slug,
                  )
                  .slice(0, 4)
                  .map((candidate) => (
                    <li key={candidate.slug}>
                      <a href={`/team/${candidate.slug}`}>
                        <span>{candidate.name}</span>
                        <span>{candidate.jobTitle}</span>
                        <ArrowUpRight
                          className="team-other-indicator team-icon"
                          size={16}
                          strokeWidth={1.8}
                          aria-hidden="true"
                        />
                      </a>
                    </li>
                  ))}
              </ul>
            </section>
          )}
        </>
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
      {'biography' in entry ? null : (
        <p className="mt-8 text-xs text-muted">Published {entry.publishedAt.slice(0, 10)}</p>
      )}
    </article>
  );
}
