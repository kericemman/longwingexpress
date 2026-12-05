import { Router } from 'express';
import type { Env } from '../config/env.js';
import type { PlatformStore } from '../platform/store.js';
export const publicPagePaths = [
  '/',
  '/about-us',
  '/air-freight',
  '/air-charter',
  '/airline-representation',
  '/flight-support',
  '/aircraft-leasing',
  '/transport-consultancy',
  '/services',
  '/contact',
  '/privacy-policy',
  '/terms-of-use',
  '/request-quote',
  '/articles',
  '/statistics',
  '/team',
  '/case-studies',
  '/reports',
];
const modules = ['articles', 'team', 'case-studies', 'reports'] as const;
const escapeXML = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]!,
  );
export function sitemapFilter(module: (typeof modules)[number]) {
  return {
    live: { $exists: true },
    ...(module === 'reports' ? { 'live.visibility': 'public' } : {}),
  };
}
export function sitemapXML(origin: string, entries: { path: string; updated?: string }[]) {
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries.map((e) => `<url><loc>${escapeXML(new URL(e.path, origin).href)}</loc>${e.updated && Number.isFinite(Date.parse(e.updated)) ? `<lastmod>${escapeXML(new Date(e.updated).toISOString())}</lastmod>` : ''}</url>`).join('')}</urlset>`;
}
export function seoRoutes(env: Env, getStore: () => PlatformStore | undefined) {
  const router = Router();
  router.get('/robots.txt', (_req, res) =>
    res
      .type('text/plain')
      .set('Cache-Control', 'no-cache')
      .send(
        env.APP_ENV === 'production'
          ? `User-agent: *\nDisallow: /admin\nDisallow: /api/\nSitemap: ${new URL('/sitemap.xml', env.PUBLIC_ORIGIN).href}\n`
          : 'User-agent: *\nDisallow: /\n',
      ),
  );
  router.get('/sitemap-pages.xml', (_req, res) =>
    res
      .type('application/xml')
      .set('Cache-Control', 'no-cache')
      .send(
        sitemapXML(
          env.PUBLIC_ORIGIN,
          publicPagePaths.map((path) => ({ path })),
        ),
      ),
  );
  router.get('/sitemap.xml', async (_req, res) => {
    const store = getStore();
    if (!store) {
      res
        .status(503)
        .set('Retry-After', '60')
        .type('text/plain')
        .send('Sitemap temporarily unavailable.');
      return;
    }
    const counts = await Promise.all(
      modules.map((module) => store.content(module).countDocuments(sitemapFilter(module))),
    );
    if (counts.some((count) => count > 10_000_000)) {
      res
        .status(503)
        .type('text/plain')
        .send('Sitemap capacity requires an updated partition configuration.');
      return;
    }
    const paths = ['/sitemap-pages.xml'];
    modules.forEach((module, index) => {
      for (let page = 1; page <= Math.ceil(counts[index]! / 1000); page++)
        paths.push(`/sitemap-${module}-${page}.xml`);
    });
    res
      .type('application/xml')
      .set('Cache-Control', 'no-cache')
      .send(
        `<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map((path) => `<sitemap><loc>${escapeXML(new URL(path, env.PUBLIC_ORIGIN).href)}</loc></sitemap>`).join('')}</sitemapindex>`,
      );
  });
  router.get(/^\/sitemap-(articles|team|case-studies|reports)-(\d+)\.xml$/, async (req, res) => {
    const store = getStore();
    if (!store) {
      res.status(503).set('Retry-After', '60').end();
      return;
    }
    const module = req.params[0] as (typeof modules)[number],
      page = Number(req.params[1]);
    if (!Number.isSafeInteger(page) || page < 1 || page > 10000) {
      res.status(404).end();
      return;
    }
    const records = await store
      .content(module)
      .find(sitemapFilter(module), { projection: { 'live.slug': 1, 'live.publishedAt': 1 } })
      .sort({ 'live.slug': 1 })
      .skip((page - 1) * 1000)
      .limit(1000)
      .toArray();
    if (!records.length) {
      res.status(404).end();
      return;
    }
    res
      .type('application/xml')
      .set('Cache-Control', 'no-cache')
      .send(
        sitemapXML(
          env.PUBLIC_ORIGIN,
          records.map((record) => ({
            path: `/${module}/${record.live!.slug}`,
            updated: record.live!.publishedAt,
          })),
        ),
      );
  });
  return router;
}
