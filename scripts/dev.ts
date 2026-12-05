import { loadLocalEnquirySettings } from './local-env.js';
import { config } from 'dotenv';
import path from 'node:path';
await loadLocalEnquirySettings();
config({
  path: process.env.ENV_FILE ? path.resolve(process.env.ENV_FILE) : path.resolve('backend/.env'),
  quiet: true,
});
if (process.env.APP_ENV && process.env.APP_ENV !== 'local')
  throw new Error(
    'Use the built server for staging/production; the development launcher is local only.',
  );
if (process.env.NODE_ENV === 'production')
  throw new Error('Use npm run build and npm start for a production runtime.');
if (process.env.EMAIL_DELIVERY_ENABLED === 'true' && !process.env.STAGING_EMAIL_ALLOWLIST?.trim()) {
  process.env.EMAIL_DELIVERY_ENABLED = 'false';
  console.info('Development email delivery disabled: no approved test recipients are configured.');
}
await import('../backend/src/server.js');
