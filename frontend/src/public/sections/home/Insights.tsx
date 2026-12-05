import type { PublicArticle } from '@longwing/shared';
import { ArrowRightIcon, ArrowUpRightIcon } from '@phosphor-icons/react';
import { Heading } from '../../../shared/ui/Heading';

function articleDate(value: string) {
  return new Intl.DateTimeFormat('en-KE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(value));
}

export function Insights({ articles }: { articles: PublicArticle[] }) {
  const [featured, ...more] = articles.slice(0, 3);

  return (
    <section className="home-insights" aria-labelledby="home-insights-title">
      <div className="site-container py-12 md:py-20">
        <header className="home-insights-heading">
          <div>
            <p className="eyebrow">INSIGHTS</p>
            <Heading id="home-insights-title" className="mt-4 max-w-2xl">
              Practical Perspectives From Cargo and Aviation.
            </Heading>
          </div>
          <div>
            <a href="/articles">
              View all insights <ArrowUpRightIcon size={18} aria-hidden="true" />
            </a>
          </div>
        </header>

        {featured ? (
          <div className="home-insights-grid">
            <article className="home-insight-featured">
              <a
                className={`home-insight-featured-media${featured.coverImageId ? '' : ' is-placeholder'}`}
                href={`/articles/${featured.slug}`}
                aria-label={`Read ${featured.title}`}
              >
                {featured.coverImageId ? (
                  <img
                    src={`/api/v1/media/${featured.coverImageId}`}
                    alt=""
                    width={1200}
                    height={750}
                    loading="lazy"
                  />
                ) : (
                  <span>Long Wing Express</span>
                )}
              </a>
              <div className="home-insight-featured-copy">
                <div className="home-insight-meta">
                  <span>FEATURED INSIGHT</span>
                  <time dateTime={featured.publishedAt}>{articleDate(featured.publishedAt)}</time>
                </div>
                <Heading level={3}>
                  <a href={`/articles/${featured.slug}`}>{featured.title}</a>
                </Heading>
                <p>{featured.summary}</p>
                <a className="home-insight-link" href={`/articles/${featured.slug}`}>
                  Read insight <ArrowRightIcon size={18} aria-hidden="true" />
                </a>
              </div>
            </article>

            <div className="home-insight-list">
              {more.map((article, index) => (
                <article key={article.slug}>
                  <div className="home-insight-meta">
                    <span>0{index + 2}</span>
                    <time dateTime={article.publishedAt}>{articleDate(article.publishedAt)}</time>
                  </div>
                  <Heading level={3}>
                    <a href={`/articles/${article.slug}`}>{article.title}</a>
                  </Heading>
                  <p>{article.summary}</p>
                  <a className="home-insight-link" href={`/articles/${article.slug}`}>
                    Read insight <ArrowRightIcon size={18} aria-hidden="true" />
                  </a>
                </article>
              ))}
            </div>
          </div>
        ) : (
          <div className="home-insights-empty">
            <p>Published insights will appear here when available.</p>
            <a href="/articles">
              Explore the insights library <ArrowRightIcon size={18} aria-hidden="true" />
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
