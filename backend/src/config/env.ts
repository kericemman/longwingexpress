import { z } from 'zod';
import { appEnvironmentSchema } from '@longwing/shared';
const hasHeaderControl = (value: string) =>
  [...value].some((character) => {
    const code = character.codePointAt(0)!;
    return code <= 0x1f || code === 0x7f || code === 0x2028 || code === 0x2029;
  });
export const emailSenderNameSchema = z
  .string()
  .max(80)
  .refine(
    (value) => value.trim().length > 0 && !hasHeaderControl(value) && !/[<>]/u.test(value),
    'Sender names must not be empty or contain control characters or angle brackets.',
  )
  .transform((value) => value.trim());
export const emailSenderAddressSchema = z
  .string()
  .max(320)
  .refine(
    (value) => !hasHeaderControl(value),
    'Sender addresses must not contain control characters.',
  )
  .transform((value) => value.trim())
  .refine((value) => {
    const match = /^(?:([^<>]+?)\s*<([^<>]+)>|([^<>]+))$/u.exec(value);
    if (!match) return false;
    const existingName = match[1]?.trim();
    if (existingName && !emailSenderNameSchema.safeParse(existingName).success) return false;
    return z.email().safeParse((match[2] ?? match[3] ?? '').trim()).success;
  }, 'Use a valid email address or safe Display Name <email> sender value.');
const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  APP_ENV: appEnvironmentSchema.default('local'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4300),
  HOST: z.string().default('127.0.0.1'),
  TRUST_PROXY_HOPS: z.coerce.number().int().min(0).max(5).default(0),
  PUBLIC_ORIGIN: z.string().url().optional(),
  CORS_ORIGINS: z.string().default(''),
  MONGODB_URI: z.string().optional(),
  MONGODB_DATABASE: z
    .string()
    .regex(/^[a-zA-Z0-9_-]+$/)
    .optional(),
  RESEND_API_KEY: z.string().optional(),
  RESEND_WEBHOOK_SECRET: z.string().optional(),
  ENQUIRY_POLICY_APPROVED: z.enum(['true', 'false']).default('false'),
  ENQUIRY_NOTIFICATION_EMAIL: z
    .union([z.email(), z.literal('')])
    .default('cargo@longwingexpress.com'),
  ENQUIRY_RETENTION_DAYS: z.coerce.number().int().min(1).max(3650).default(30),
  ENQUIRY_PRIVACY_VERSION: z.string().min(1).max(80).default('development-v1'),
  EMAIL_WORKER_ENABLED: z.enum(['true', 'false']).default('false'),
  EMAIL_FROM: emailSenderAddressSchema.default('no-reply@longwingexpress.co.ke'),
  EMAIL_FROM_NAME: emailSenderNameSchema.default('Longwing Express'),
  NEWSLETTER_EMAIL_FROM: emailSenderAddressSchema.default('notifications@longwingexpress.co.ke'),
  NEWSLETTER_EMAIL_FROM_NAME: emailSenderNameSchema.default('Longwing Express Team'),
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),
  EMAIL_DELIVERY_ENABLED: z.enum(['true', 'false']).default('false'),
  STAGING_EMAIL_ALLOWLIST: z.string().default(''),
  MEDIA_NAMESPACE: z.string().default('longwing/local'),
});
export type Env = z.infer<typeof schema> & { PUBLIC_ORIGIN: string };
export function parseEnv(input: Record<string, string | undefined>): Env {
  if (input.NODE_ENV === 'production' && !input.APP_ENV)
    throw new Error('Production runtime requires explicit APP_ENV');
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    // Never stringify input or invalid values: they may be credentials.
    throw new Error(
      `Invalid environment fields: ${[...new Set(parsed.error.issues.map((issue) => issue.path[0]))].join(', ')}`,
    );
  }
  const env = {
    ...parsed.data,
    PUBLIC_ORIGIN: parsed.data.PUBLIC_ORIGIN ?? `http://${parsed.data.HOST}:${parsed.data.PORT}`,
  };
  const origin = new URL(env.PUBLIC_ORIGIN);
  if (origin.username || origin.password || origin.pathname !== '/' || origin.search || origin.hash)
    throw new Error('PUBLIC_ORIGIN must be an origin without credentials, path, query or fragment');
  if (env.APP_ENV !== 'local' && (env.NODE_ENV !== 'production' || origin.protocol !== 'https:'))
    throw new Error('Staging/production require a production build and an HTTPS public origin');
  if (env.MEDIA_NAMESPACE !== `longwing/${env.APP_ENV}`)
    throw new Error('MEDIA_NAMESPACE must match APP_ENV');
  if (env.EMAIL_DELIVERY_ENABLED === 'true' && !env.RESEND_API_KEY)
    throw new Error('Email delivery requires RESEND_API_KEY');
  if (
    env.APP_ENV !== 'production' &&
    env.EMAIL_DELIVERY_ENABLED === 'true' &&
    !env.STAGING_EMAIL_ALLOWLIST.trim()
  )
    throw new Error('Non-production email delivery requires an explicit recipient allowlist');
  if (
    env.APP_ENV === 'production' &&
    env.ENQUIRY_POLICY_APPROVED === 'true' &&
    (!input.ENQUIRY_RETENTION_DAYS || env.ENQUIRY_PRIVACY_VERSION === 'development-v1')
  )
    throw new Error(
      'Production enquiry intake requires explicit retention and an approved privacy notice version.',
    );
  for (const value of env.CORS_ORIGINS.split(',').filter(Boolean)) {
    if (new URL(value.trim()).origin !== value.trim())
      throw new Error('CORS_ORIGINS must contain exact origins');
  }
  return env;
}
