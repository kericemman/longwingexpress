import { config } from 'dotenv';
import { loadLocalEnquirySettings } from './local-env.js';
import { parseEnv } from '../backend/src/config/env.js';
import { connectPlatform } from '../backend/src/platform/store.js';
import { processEmailJobs, processMailingJobs } from '../backend/src/platform/email.js';
await loadLocalEnquirySettings();
if (process.env.ENV_FILE || !process.env.APP_ENV || process.env.APP_ENV === 'local')
  config({ path: process.env.ENV_FILE ?? 'backend/.env', quiet: true });
const env = parseEnv(process.env);
if (!env.MONGODB_URI) throw new Error('Configure MongoDB before processing email jobs.');
const database = env.MONGODB_DATABASE ?? (env.APP_ENV === 'local' ? 'longwing_local' : undefined);
if (!database) throw new Error('Configure the environment database.');
const platform = await connectPlatform(env.MONGODB_URI, database);
try {
  console.info({
    enquiries: await processEmailJobs(env, platform.store),
    mailing: await processMailingJobs(env, platform.store),
  });
} finally {
  await platform.client.close();
}
