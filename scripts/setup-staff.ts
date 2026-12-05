import { loadLocalEnquirySettings } from './local-env.js';
import { config } from 'dotenv';
import { parseEnv } from '../backend/src/config/env.js';
import { connectPlatform } from '../backend/src/platform/store.js';
import { provisionLocalStaff } from './local-staff.js';
await loadLocalEnquirySettings();
config({ path: 'backend/.env', quiet: true });
const env = parseEnv(process.env);
if (env.APP_ENV !== 'local' || !env.MONGODB_URI)
  throw new Error('Staff development setup requires local mode and a configured MongoDB URI.');
const platform = await connectPlatform(env.MONGODB_URI, 'longwing_local');
try {
  await provisionLocalStaff(platform.store);
} finally {
  await platform.client.close();
}
