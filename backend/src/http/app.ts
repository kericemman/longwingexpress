import express, { type ErrorRequestHandler } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { randomUUID, randomBytes } from 'node:crypto';
import { healthSchema, type ApiError } from '@longwing/shared';
import type { Env } from '../config/env.js';
export function createApp(env: Env, platform?: express.Router, webhook?: express.RequestHandler) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', env.TRUST_PROXY_HOPS);
  if (env.APP_ENV !== 'production')
    app.use((_req, res, next) => {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      next();
    });
  app.use((_req, res, next) => {
    res.locals.requestId = randomUUID();
    res.locals.nonce = randomBytes(18).toString('base64');
    res.setHeader('X-Request-ID', res.locals.requestId as string);
    next();
  });
  app.use(
    helmet({
      strictTransportSecurity: env.APP_ENV === 'local' ? false : undefined,
      contentSecurityPolicy:
        env.NODE_ENV !== 'production'
          ? false
          : {
              directives: {
                'script-src': [
                  "'self'",
                  (_req, res) => `'nonce-${(res as express.Response).locals.nonce as string}'`,
                ],
                'style-src': ["'self'"],
                'font-src': ["'self'"],
                'img-src': ["'self'", 'data:', 'https:'],
                'frame-src': ['https://www.youtube-nocookie.com', 'https://www.google.com'],
                'connect-src': ["'self'"],
                'object-src': ["'none'"],
                'upgrade-insecure-requests': env.APP_ENV === 'local' ? null : [],
              },
            },
    }),
  );
  const allowed = new Set([
    env.PUBLIC_ORIGIN,
    ...env.CORS_ORIGINS.split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  ]);
  if (env.APP_ENV === 'local') {
    allowed.add(`http://127.0.0.1:${env.PORT}`);
    allowed.add(`http://localhost:${env.PORT}`);
  }
  app.use(
    '/api',
    cors({ origin: (origin, cb) => cb(null, !origin || allowed.has(origin)), credentials: false }),
  );
  app.use('/api', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });
  app.use(
    '/api',
    rateLimit({
      windowMs: 60_000,
      limit: 120,
      standardHeaders: 'draft-8',
      legacyHeaders: false,
      handler: (_req, res) =>
        res
          .status(429)
          .json(
            errorBody(
              'RATE_LIMITED',
              'Too many requests. Please try again shortly.',
              res.locals.requestId as string,
            ),
          ),
    }),
  );
  if (webhook)
    app.post(
      '/api/v1/webhooks/resend',
      express.raw({ type: 'application/json', limit: '64kb' }),
      webhook,
    );
  app.use('/api', express.json({ limit: '256kb', strict: true }));
  app.get('/api/v1/health/live', (_req, res) =>
    res.json(
      healthSchema.parse({
        status: 'ok',
        service: 'long-wing-platform',
        scope: 'application-runtime',
        requestId: res.locals.requestId,
      }),
    ),
  );
  // Content APIs and SSR libraries require MongoDB, so readiness must include its connection.
  app.get('/api/v1/health/ready', (_req, res) => {
    const ready = res.app.locals.renderReady === true && res.app.locals.platformEnabled === true;
    res.status(ready ? 200 : 503).json(
      healthSchema.parse({
        status: ready ? 'ok' : 'not_ready',
        service: 'long-wing-platform',
        scope: 'application-readiness',
        requestId: res.locals.requestId,
      }),
    );
  });
  if (platform) app.use('/api/v1', platform);
  app.use('/api', (_req, res) =>
    res
      .status(404)
      .json(errorBody('NOT_FOUND', 'API endpoint not found.', res.locals.requestId as string)),
  );
  return app;
}
export function errorBody(
  code: ApiError['error']['code'],
  message: string,
  requestId: string,
): ApiError {
  return { error: { code, message, requestId } };
}
export const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }
  const status =
    typeof error === 'object' && error !== null && 'status' in error ? Number(error.status) : 500;
  const badInput = status === 400 || status === 413;
  res
    .status(badInput ? status : 500)
    .json(
      errorBody(
        badInput ? 'VALIDATION_ERROR' : 'INTERNAL_ERROR',
        badInput ? 'Invalid request body.' : 'An unexpected error occurred.',
        res.locals.requestId as string,
      ),
    );
};
