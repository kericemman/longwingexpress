import type { Env } from '../config/env.js';
export function canDeliverEmail(env: Env, recipient: string): boolean {
  if (env.EMAIL_DELIVERY_ENABLED !== 'true') return false;
  if (env.APP_ENV === 'production') return true;
  const allowed = env.STAGING_EMAIL_ALLOWLIST.split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return allowed.includes(recipient.trim().toLowerCase());
}
export function mediaPrefix(env: Env): string {
  return env.MEDIA_NAMESPACE;
}
