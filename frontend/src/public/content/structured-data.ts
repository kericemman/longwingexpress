import { siteImages } from './site-images';
import type { SitePage } from './pages';
export function structuredData(page: SitePage, origin: string, canonical: string) {
  if (page.status !== 200 || page.kind === 'admin') return '';
  const organization = {
    '@type': 'Organization',
    '@id': new URL('/#organization', origin).href,
    name: 'Long Wing Express Limited',
    url: origin,
    logo: siteImages['long-wing-logo.jpg'],
  };
  const graph: Record<string, unknown>[] = [
    organization,
    {
      '@type': 'WebPage',
      '@id': canonical,
      url: canonical,
      name: page.title,
      description: page.description,
      publisher: { '@id': organization['@id'] },
    },
  ];
  if (page.path === '/air-freight')
    graph.push({
      '@type': 'Service',
      name: 'Air Freight',
      serviceType: 'Air freight and logistics',
      url: canonical,
      description: page.description,
      provider: { '@id': organization['@id'] },
    });
  if (page.article)
    graph.push({
      '@type': 'BlogPosting',
      headline: page.article.title,
      description: page.article.summary,
      datePublished: page.article.publishedAt,
      dateModified: page.article.publishedAt,
      author: {
        '@type': 'Person',
        name: page.article.bylineName || page.article.authorName,
        ...(page.article.bylinePosition ? { jobTitle: page.article.bylinePosition } : {}),
      },
      articleSection: page.article.category,
      timeRequired: `PT${page.article.readingMinutes || 1}M`,
      ...(page.article.coverImageId
        ? { image: new URL(`/api/v1/media/${page.article.coverImageId}`, origin).href }
        : {}),
      publisher: { '@id': organization['@id'] },
      mainEntityOfPage: { '@id': canonical },
    });
  if (page.entry && 'name' in page.entry)
    graph.push({
      '@type': 'Person',
      name: page.entry.name,
      jobTitle: page.entry.jobTitle,
      url: canonical,
      worksFor: { '@id': organization['@id'] },
      ...(page.entry.profileLink ? { sameAs: [page.entry.profileLink] } : {}),
    });
  const parts = page.path.split('/').filter(Boolean),
    items = [{ '@type': 'ListItem', position: 1, name: 'Home', item: new URL('/', origin).href }];
  if (parts.length > 1)
    items.push({
      '@type': 'ListItem',
      position: 2,
      name:
        (
          {
            articles: 'Articles',
            team: 'Our team',
            'case-studies': 'Case studies',
            reports: 'Company reports',
          } as Record<string, string>
        )[parts[0]!] ?? parts[0]!,
      item: new URL(`/${parts[0]}`, origin).href,
    });
  if (page.path !== '/')
    items.push({
      '@type': 'ListItem',
      position: items.length + 1,
      name: page.title,
      item: canonical,
    });
  if (items.length > 1) graph.push({ '@type': 'BreadcrumbList', itemListElement: items });
  const data = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
  return `<script type="application/ld+json" nonce="<!--csp-nonce-->">${data}</script>`;
}
