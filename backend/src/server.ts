import { searchQuerySchema } from '@longwing/shared';
import { searchPublished } from './platform/search.js';
import { resendWebhook, processEmailJobs } from './platform/email.js';
import { seoRoutes } from './http/seo.js';
import { config } from 'dotenv';
import { readFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { createServer } from 'node:http';
import express from 'express';
import { connectPlatform } from './platform/store.js';
import { platformRoutes } from './platform/routes.js';
import { parseEnv } from './config/env.js';
import { createApp, errorHandler } from './http/app.js';
import { renderMiddleware, type Render } from './http/render.js';
const root = fileURLToPath(new URL('../..', import.meta.url));
// Explicit override lets staging/prod avoid local files; values already set by the host win.
if (process.env.ENV_FILE || !process.env.APP_ENV || process.env.APP_ENV === 'local') {
  config({
    path: process.env.ENV_FILE
      ? path.resolve(process.env.ENV_FILE)
      : path.join(root, 'backend/.env'),
    quiet: true,
  });
}
const env = parseEnv(process.env);
let platform: Awaited<ReturnType<typeof connectPlatform>> | undefined;
const database = env.MONGODB_DATABASE ?? (env.APP_ENV === 'local' ? 'longwing_local' : undefined);
if (env.MONGODB_URI && database) {
  try {
    platform = await connectPlatform(env.MONGODB_URI, database);
    console.info('Platform database connected.');
  } catch {
    console.error('Platform database unavailable; staff and content APIs will return 503.');
  }
}
const app = createApp(
  env,
  platformRoutes(env, () => platform?.store),
  resendWebhook(env, () => platform?.store),
);
app.locals.platformEnabled = Boolean(platform);
app.use(seoRoutes(env, () => platform?.store));
const loadContent = async (url: string) => {
  const pathname = new URL(url, env.PUBLIC_ORIGIN).pathname;
  const enquiryOptions = {
    privacyVersion: env.ENQUIRY_PRIVACY_VERSION,
    retentionDays: env.ENQUIRY_RETENTION_DAYS,
    available:
      Boolean(platform) &&
      (env.APP_ENV !== 'production' ||
        (env.ENQUIRY_POLICY_APPROVED === 'true' &&
          env.ENQUIRY_PRIVACY_VERSION !== 'development-v1')),
  };
  if (pathname === '/contact' || pathname === '/request-quote') return { enquiryOptions };
  if (pathname === '/search') {
    const parsed = searchQuerySchema.safeParse(
      Object.fromEntries(new URL(url, env.PUBLIC_ORIGIN).searchParams),
    );
    if (!parsed.success) return { searchInvalid: true };
    if (!platform) return { unavailable: true };
    try {
      return { search: await searchPublished(platform.store, parsed.data) };
    } catch {
      return { unavailable: true };
    }
  }
  if (['/statistics', '/', '/about-us', '/air-freight'].includes(pathname)) {
    const placement =
      pathname === '/'
        ? 'home'
        : pathname === '/about-us'
          ? 'about'
          : pathname === '/air-freight'
            ? 'freight'
            : undefined;
    if (!platform) return { unavailable: true };
    if (pathname === '/') {
      const [statistics, performanceReportPath, articles, partners, testimonials] =
        await Promise.all([
          platform.store.publicStatistics(placement),
          platform.store.publicPerformanceReportPath(),
          platform.store.publicArticles(1),
          platform.store.publicPartners(),
          platform.store.publicTestimonials(),
        ]);
      return {
        statistics,
        performanceReportPath,
        items: articles.items.slice(0, 3),
        partners,
        testimonials,
      };
    }
    return { statistics: await platform.store.publicStatistics(placement) };
  }
  if (pathname === '/articles')
    return platform
      ? await platform.store.publicArticles(
          Math.max(
            1,
            Math.min(
              10000,
              Math.floor(Number(new URL(url, env.PUBLIC_ORIGIN).searchParams.get('page')) || 1),
            ),
          ),
        )
      : { items: [], total: 0, unavailable: true };
  if (/^\/articles\/[a-z0-9-]+$/.test(pathname))
    return platform
      ? { article: await platform.store.publicArticle(pathname.split('/')[2]!), enquiryOptions }
      : { unavailable: true, enquiryOptions };
  const libraryMatch = /^\/(team|case-studies|reports)(?:\/([a-z0-9-]+))?$/.exec(pathname);
  if (libraryMatch) {
    if (!platform) return { unavailable: true };
    const module = libraryMatch[1] as 'team' | 'case-studies' | 'reports';
    if (libraryMatch[2]) {
      const entry = await platform.store.publicEntry(module, libraryMatch[2]);
      if (module === 'team') {
        const related = await platform.store.publicLibrary('team', 1);
        return {
          entry,
          entries: related.items,
          entryTotal: related.total,
          entryPage: related.page,
        };
      }
      return { entry };
    }
    const page = Math.max(
      1,
      Math.min(
        10000,
        Math.floor(Number(new URL(url, env.PUBLIC_ORIGIN).searchParams.get('page')) || 1),
      ),
    );
    const result = await platform.store.publicLibrary(module, page);
    return { entries: result.items, entryTotal: result.total, entryPage: result.page };
  }
  return undefined;
};
const server = createServer(app);
const frontend = path.join(root, 'frontend');
let closeVite: (() => Promise<void>) | undefined;
if (env.NODE_ENV !== 'production') {
  const { createServer: createVite } = await import('vite');
  const vite = await createVite({
    root: frontend,
    configFile: path.join(frontend, 'vite.config.ts'),
    server: { middlewareMode: true, ws: { server } },
    appType: 'custom',
  });
  app.use(vite.middlewares);
  app.use(
    renderMiddleware(
      async (url) =>
        vite.transformIndexHtml(url, await readFile(path.join(frontend, 'index.html'), 'utf8')),
      async () => (await vite.ssrLoadModule('/src/entry-server.tsx')).render as Render,
      env.PUBLIC_ORIGIN,
      loadContent,
    ),
  );
  closeVite = () => vite.close();
} else {
  app.use(
    '/assets',
    express.static(path.join(frontend, 'dist/client/assets'), {
      maxAge: '1h',
      setHeaders: (res, file) => {
        if (/[-][A-Za-z0-9_-]{8,}\.(?:js|css|woff2?)$/.test(path.basename(file))) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        }
      },
    }),
  );
  const entry = (await import(
    pathToFileURL(path.join(frontend, 'dist/server/entry-server.js')).href
  )) as { render: Render };
  const template = await readFile(path.join(frontend, 'dist/client/index.html'), 'utf8');
  app.use(
    renderMiddleware(
      async () => template,
      async () => entry.render,
      env.PUBLIC_ORIGIN,
      loadContent,
    ),
  );
}
app.use(errorHandler);
app.locals.renderReady = true;
server.listen(env.PORT, env.HOST, () =>
  console.info(`Long Wing ${env.APP_ENV} runtime listening at http://${env.HOST}:${env.PORT}`),
);
let databaseReconnectBusy = false;
const databaseRetryTimer =
  env.MONGODB_URI && database
    ? setInterval(() => {
        if (platform || databaseReconnectBusy || shuttingDown) return;
        databaseReconnectBusy = true;
        void connectPlatform(env.MONGODB_URI!, database)
          .then((connection) => {
            platform = connection;
            app.locals.platformEnabled = true;
            console.info('Platform database connected.');
          })
          .catch(() => console.error('Platform database unavailable; retrying shortly.'))
          .finally(() => {
            databaseReconnectBusy = false;
          });
      }, 10_000)
    : undefined;
databaseRetryTimer?.unref();
let emailBusy = false;
const emailTimer =
  env.EMAIL_WORKER_ENABLED === 'true' && env.EMAIL_DELIVERY_ENABLED === 'true'
    ? setInterval(() => {
        if (emailBusy || !platform) return;
        emailBusy = true;
        void processEmailJobs(env, platform.store)
          .catch(() => console.error('Email worker unavailable; accepted enquiries remain stored.'))
          .finally(() => {
            emailBusy = false;
          });
      }, 10000)
    : undefined;
emailTimer?.unref();
let shuttingDown = false;
function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  if (emailTimer) clearInterval(emailTimer);
  if (databaseRetryTimer) clearInterval(databaseRetryTimer);
  app.locals.renderReady = false;
  const timeout = setTimeout(() => process.exit(1), 10_000);
  timeout.unref();
  void (async () => {
    // Close HMR sockets before waiting for HTTP shutdown; otherwise watch restarts hang.
    await closeVite?.();
    await platform?.client.close();
    server.close(() => {
      clearTimeout(timeout);
      process.exit(0);
    });
  })();
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
