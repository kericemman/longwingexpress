import type { RequestHandler } from 'express';
export type RenderResult = { html: string; head: string; initialData: unknown; status: number };
export type Render = (url: string, origin: string, content?: unknown) => RenderResult;
const legacyPagePaths: Record<string, string> = {
  '/aboutus.html': '/about-us',
  '/airfreight.html': '/air-freight',
  '/aircharter.html': '/air-charter',
  '/GSA.html': '/airline-representation',
  '/gsa.html': '/airline-representation',
  '/flightsupport.html': '/flight-support',
  '/aircraftleasing.html': '/aircraft-leasing',
  '/transportconsultancy.html': '/transport-consultancy',
  '/solutions.html': '/services',
  '/contact.html': '/contact',
};
export function serialize(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}
export function renderMiddleware(
  getTemplate: (url: string) => Promise<string>,
  getRender: () => Promise<Render>,
  origin: string,
  loadContent?: (url: string) => Promise<unknown>,
): RequestHandler {
  return async (req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.status(405).set('Allow', 'GET, HEAD').send('Method not allowed');
      return;
    }
    try {
      const canonicalPath = legacyPagePaths[req.path];
      if (canonicalPath) {
        const queryIndex = req.originalUrl.indexOf('?');
        const query = queryIndex >= 0 ? req.originalUrl.slice(queryIndex) : '';
        res.redirect(301, `${canonicalPath}${query}`);
        return;
      }
      if (req.path === '/index.html') {
        res.redirect(
          301,
          `/${req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : ''}`,
        );
        return;
      }
      if (
        !req.app.locals.platformEnabled &&
        req.path.startsWith('/admin') &&
        (req.path === '/admin' || req.path.startsWith('/admin/'))
      ) {
        res
          .status(401)
          .set({ 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' })
          .send(
            '<!doctype html><html lang="en"><title>Access restricted | Long Wing Express</title><main><h1>Access restricted</h1><p>Authorized staff access is required.</p><a href="/">Return to the homepage</a></main></html>',
          );
        return;
      }
      const render = await getRender();
      const result = render(req.originalUrl, origin, await loadContent?.(req.originalUrl));
      const template = await getTemplate(req.originalUrl);
      const bootstrap = `<script id="page-data" type="application/json" nonce="${res.locals.nonce as string}">${serialize(result.initialData)}</script>`;
      const html = template
        .replace('<!--head-->', result.head)
        .replace('<!--app-html-->', result.html)
        .replace('<!--page-data-->', bootstrap)
        .replaceAll('<!--csp-nonce-->', String(res.locals.nonce));
      if (req.path.startsWith('/admin')) res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      res
        .status(result.status)
        .set('Cache-Control', req.path.startsWith('/admin') ? 'no-store' : 'no-cache')
        .type('html')
        .send(html);
    } catch (error) {
      next(error);
    }
  };
}
