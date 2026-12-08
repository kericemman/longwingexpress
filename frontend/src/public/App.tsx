import { AirFreight } from './pages/services/AirFreight';
import { AirCharter } from './pages/services/AirCharter';
import { GSA } from './pages/services/GSA';
import { FlightSupport } from './pages/services/FlightSupport';
import { AircraftLeasing } from './pages/services/AircraftLeasing';
import { TransportConsultancy } from './pages/services/TransportConsultancy';
import { FreightQuote } from './sections/home/FreightQuote';
import { WhyLongWing } from './sections/home/WhyLongWing';
import { Destinations } from './sections/home/Destinations';
import { TrackRecord } from './sections/home/TrackRecord';
import { OurServices } from './sections/home/OurServices';
import { Hero } from './sections/home/Hero';
import { Partners } from './sections/home/Partners';
import { AchievementCounter } from './sections/home/AchievementCounter';
import { Insights } from './sections/home/Insights';
import { Testimonials } from './sections/home/Testimonials';
import { TestimonialSubmission } from './pages/TestimonialSubmission';
import { TestimonialConsent } from './pages/TestimonialConsent';
import { TestimonialTerms } from './pages/TestimonialTerms';
import { About } from './pages/company/About';
import { Contact } from './pages/company/Contact';
import { LegalPage } from './pages/company/LegalPage';
import { Footer } from './components/layout/Footer';
import { PublicSearch } from './pages/search/PublicSearch';
import { ArrowRightIcon } from '@phosphor-icons/react';
import { PublishedEntries, PublishedEntry } from './pages/libraries/PublishedEntries';
import { EnquiryForm } from './components/forms/EnquiryForm';
import { StatisticsList } from './pages/statistics/StatisticsList';
import { RichContent } from '../shared/ui/RichContent';
import { Heading } from '../shared/ui/Heading';
import { ArticleDetail } from './pages/articles/ArticleDetail';
import { Header } from './components/layout/Header';
import { services, type SitePage } from './content/pages';
export function App({ page }: { page: SitePage }) {
  const teamProfile = page.path.startsWith('/team/') && page.entry && 'biography' in page.entry;
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header path={page.path} />
      <main id="main">
        {page.kind === 'service' && page.path === '/air-freight' ? (
          <AirFreight />
        ) : page.path === '/air-charter' ? (
          <AirCharter />
        ) : page.path === '/airline-representation' ? (
          <GSA />
        ) : page.path === '/flight-support' ? (
          <FlightSupport />
        ) : page.path === '/aircraft-leasing' ? (
          <AircraftLeasing />
        ) : page.path === '/transport-consultancy' ? (
          <TransportConsultancy />
        ) : page.path === '/about-us' ? (
          <About />
        ) : page.path === '/contact' ? (
          <Contact enquiryOptions={page.enquiryOptions} />
        ) : page.path === '/privacy-policy' ? (
          <LegalPage type="privacy" />
        ) : page.path === '/terms-of-use' ? (
          <LegalPage type="terms" />
        ) : page.kind === 'testimonial' ? (
          <TestimonialSubmission token={page.path.split('/').pop() ?? ''} />
        ) : page.kind === 'testimonial-consent' ? (
          <TestimonialConsent />
        ) : page.kind === 'testimonial-terms' ? (
          <TestimonialTerms />
        ) : page.kind === 'article' && page.article ? (
          <ArticleDetail article={page.article} enquiryOptions={page.enquiryOptions} />
        ) : page.kind === 'home' ? (
          <>
            <Hero />

            <AchievementCounter items={page.statistics ?? []} />
            <Partners items={page.partners ?? []} />
            <Testimonials items={page.testimonials ?? []} />
            <OurServices />
            <WhyLongWing />
            {page.entries && <PublishedEntries page={page} />}
            {page.entry && <PublishedEntry entry={page.entry} />}
            <FreightQuote />
            <TrackRecord items={page.statistics ?? []} reportPath={page.performanceReportPath} />
            <Destinations />

            <Insights articles={page.articles ?? []} />
          </>
        ) : (
          <section className="site-container min-h-[55vh] py-12 md:py-16">
            <nav
              className="flex flex-wrap items-center gap-2 text-sm text-muted"
              aria-label="Breadcrumb"
            >
              <a href="/" className="hover:text-brand">
                Home
              </a>
              {(page.kind === 'article' || page.kind === 'entry') && (
                <>
                  <span aria-hidden="true">/</span>
                  <a className="hover:text-brand" href={`/${page.path.split('/')[1]}`}>
                    {
                      (
                        {
                          articles: 'Articles',
                          team: 'Our team',
                          'case-studies': 'Case studies',
                          reports: 'Company reports',
                        } as Record<string, string>
                      )[page.path.split('/')[1]!]
                    }
                  </a>
                </>
              )}
              <span aria-hidden="true">/</span>
              <span aria-current="page">{page.title}</span>
            </nav>
            {!teamProfile && (
              <>
                <p className="eyebrow mt-8">LONG WING EXPRESS</p>
                <Heading level={1} className="mt-3 max-w-3xl">
                  {page.title}
                </Heading>
              </>
            )}
            {page.article?.richBody && (
              <div className="mt-6 max-w-3xl">
                <RichContent document={page.article.richBody} />
              </div>
            )}
            {(page.article?.richBody ? [] : page.paragraphs).map((p, i) => (
              <p className="mt-5 max-w-3xl leading-relaxed text-muted" key={i}>
                {p}
              </p>
            ))}
            {page.entries && !teamProfile && <PublishedEntries page={page} />}
            {page.entry && (
              <PublishedEntry
                entry={page.entry}
                otherEntries={teamProfile ? (page.entries ?? []) : []}
              />
            )}
            {page.statistics && <StatisticsList items={page.statistics} />}
            {page.kind === 'search' && <PublicSearch page={page} />}
            {page.kind === 'statistics' && !page.statistics?.length && (
              <p className="mt-8 text-muted">
                {page.unavailable
                  ? 'Statistics are temporarily unavailable.'
                  : 'No approved statistics have been published yet.'}
              </p>
            )}
            {page.kind === 'article' && (
              <p className="mt-5 text-sm text-muted">
                By {page.article?.authorName} ·{' '}
                {page.article && new Date(page.article.publishedAt).toISOString().slice(0, 10)}
              </p>
            )}
            {page.kind === 'library' && page.path === '/articles' && !!page.articles?.length && (
              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {page.articles.map((article) => (
                  <article key={article.slug} className="article-library-card">
                    <a
                      className={`article-library-cover${article.coverImageId ? '' : ' is-placeholder'}`}
                      href={`/articles/${article.slug}`}
                      aria-label={`Read ${article.title}`}
                    >
                      {article.coverImageId ? (
                        <img
                          src={`/api/v1/media/${article.coverImageId}`}
                          alt=""
                          loading="lazy"
                          width={720}
                          height={450}
                        />
                      ) : (
                        <span>Long Wing Express Insights</span>
                      )}
                    </a>
                    <Heading level={2}>
                      <a className="hover:text-brand" href={`/articles/${article.slug}`}>
                        {article.title}
                      </a>
                    </Heading>
                    <p className="mt-4 text-muted">{article.summary}</p>
                    <a className="nav-link mt-4" href={`/articles/${article.slug}`}>
                      Read article →
                    </a>
                  </article>
                ))}
              </div>
            )}
            {page.path === '/articles' && !!page.articles?.length && (
              <nav className="mt-6 flex gap-4" aria-label="Article pages">
                {(page.articlePage ?? 1) > 1 && (
                  <a
                    className="button-secondary"
                    href={`/articles?page=${(page.articlePage ?? 1) - 1}`}
                  >
                    Previous page
                  </a>
                )}
                {(page.articlePage ?? 1) * 12 < (page.articleTotal ?? 0) && (
                  <a
                    className="button-secondary"
                    href={`/articles?page=${(page.articlePage ?? 1) + 1}`}
                  >
                    Next page
                  </a>
                )}
              </nav>
            )}
            {page.kind === 'library' && !page.articles?.length && !page.entries && (
              <p className="mt-8 border-t border-line pt-6 text-muted">
                {page.unavailable
                  ? 'Articles are temporarily unavailable. Please try again later.'
                  : 'No published entries are available yet.'}
              </p>
            )}
            {page.kind === 'quote' && (
              <div className="quote-page-layout">
                <div>
                  <p className="mt-2 max-w-2xl leading-relaxed text-muted">
                    {page.enquiryService === 'air-freight'
                      ? "Tell us what you're shipping, where it's going, and when you need it there."
                      : 'Share the service-specific details below so our team can assess your requirements and discuss the next step.'}
                  </p>
                  <EnquiryForm
                    service={page.enquiryService ?? 'air-freight'}
                    enquiryOptions={page.enquiryOptions}
                  />
                </div>
              </div>
            )}
            {page.kind === 'solutions' && (
              <div className="mt-8 grid gap-4 md:grid-cols-2">
                {services.map((s) => (
                  <a
                    className="flex min-h-16 items-center justify-between border-b border-line py-4 text-brand"
                    href={s.path}
                    key={s.path}
                  >
                    {s.label}
                    <ArrowRightIcon size={18} />
                  </a>
                ))}
              </div>
            )}
            {page.kind === 'not_found' && (
              <>
                <p className="mt-5 text-muted">Check the address or return to the homepage.</p>
                <a className="button-secondary mt-6" href="/">
                  Return home
                </a>
              </>
            )}
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
