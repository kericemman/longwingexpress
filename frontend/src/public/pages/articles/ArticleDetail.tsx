import {
  articleCategoryLabels,
  calculateReadingMinutes,
  type PublicArticle,
} from '@longwing/shared';
import { Heading } from '../../../shared/ui/Heading';
import { RichContent, richHeadings } from '../../../shared/ui/RichContent';
import { SubscribeForm } from '../../components/forms/SubscribeForm';
import type { EnquiryOptions } from '../../content/pages';

const publishedDate = (value: string) =>
  new Intl.DateTimeFormat('en-KE', {
    dateStyle: 'long',
    timeZone: 'Africa/Nairobi',
  }).format(new Date(value));

export function ArticleDetail({
  article,
  enquiryOptions,
}: {
  article: PublicArticle;
  enquiryOptions?: EnquiryOptions;
}) {
  const headings = article.richBody ? richHeadings(article.richBody) : [];
  const category = articleCategoryLabels[article.category ?? 'company-news'];
  const author = article.bylineName || article.authorName;
  const position = article.bylinePosition || 'Long Wing Express';
  const readingMinutes = article.readingMinutes || calculateReadingMinutes(article.body);

  return (
    <article className="article-detail">
      <header className="article-detail-hero">
        <div className="site-container article-detail-hero-grid">
          <div className="article-detail-hero-copy">
            <nav className="article-detail-breadcrumb" aria-label="Breadcrumb">
              <a href="/">Home</a>
              <span aria-hidden="true">/</span>
              <a href="/articles">Articles</a>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{category}</span>
            </nav>
            <p className="eyebrow mt-8">{category}</p>
            <Heading level={1} className="mt-4">
              {article.title}
            </Heading>
            <p className="article-detail-summary">{article.summary}</p>
            <p className="article-detail-published">
              Published {publishedDate(article.publishedAt)}
            </p>
          </div>
          <figure
            className={`article-detail-cover${article.coverImageId ? '' : ' is-placeholder'}`}
          >
            {article.coverImageId ? (
              <img
                src={`/api/v1/media/${article.coverImageId}`}
                alt={`${article.title} cover`}
                width={1200}
                height={750}
                fetchPriority="high"
              />
            ) : (
              <div aria-label="Long Wing Express article">
                <span>LONG WING EXPRESS</span>
                <strong>Insights</strong>
              </div>
            )}
          </figure>
        </div>
      </header>

      <div className="site-container article-detail-layout">
        <div className="article-detail-content">
          {article.richBody ? (
            <RichContent document={article.richBody} headingAnchors />
          ) : (
            article.body.split(/\n\s*\n/).map((paragraph) => <p key={paragraph}>{paragraph}</p>)
          )}
          <SubscribeForm enquiryOptions={enquiryOptions} />
        </div>

        <aside className="article-detail-sidebar" aria-label="Article information">
          <div className="article-author">
            <p className="article-sidebar-label">Written by</p>
            <p className="article-author-name">{author}</p>
            <p className="article-author-position">{position}</p>
          </div>
          <dl className="article-detail-meta">
            <div>
              <dt>Reading time</dt>
              <dd>{readingMinutes} min read</dd>
            </div>
            <div>
              <dt>Category</dt>
              <dd>{category}</dd>
            </div>
          </dl>
          {headings.length > 0 && (
            <nav className="article-table-contents" aria-label="Table of contents">
              <p className="article-sidebar-label">In this article</p>
              <ol>
                {headings.map((heading) => (
                  <li className={heading.level === 3 ? 'is-subheading' : ''} key={heading.id}>
                    <a href={`#${heading.id}`}>{heading.text}</a>
                  </li>
                ))}
              </ol>
            </nav>
          )}
        </aside>
      </div>
    </article>
  );
}
