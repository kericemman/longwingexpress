import { readFile } from 'node:fs/promises';
export async function loadLocalEnquirySettings() {
  if (process.env.APP_ENV && process.env.APP_ENV !== 'local') return;
  try {
    const settings = JSON.parse(await readFile('.local/enquiry-settings.json', 'utf8')) as Record<
      string,
      string
    >;
    for (const key of [
      'EMAIL_FROM',
      'EMAIL_FROM_NAME',
      'NEWSLETTER_EMAIL_FROM',
      'NEWSLETTER_EMAIL_FROM_NAME',
      'ENQUIRY_NOTIFICATION_EMAIL',
      'STAGING_EMAIL_ALLOWLIST',
      'EMAIL_DELIVERY_ENABLED',
      'EMAIL_WORKER_ENABLED',
    ])
      if (process.env[key] === undefined && typeof settings[key] === 'string')
        process.env[key] = settings[key];
  } catch (error) {
    if (!(
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 'ENOENT'
    ))
      // eslint-disable-next-line preserve-caught-error -- Do not expose private configuration parse details.
      throw new Error('Local enquiry settings could not be loaded.');
  }
}
