import { config } from 'dotenv';
import { connectPlatform } from '../backend/src/platform/store.js';
config({ path: 'backend/.env', quiet: true });
try {
  if (!process.env.MONGODB_URI) throw new Error('Missing URI');
  const platform = await connectPlatform(process.env.MONGODB_URI, 'longwing_local');
  console.info('Database connection and development indexes verified.');
  await platform.client.close();
} catch {
  console.error('Database connection failed. Credentials were not logged.');
  process.exitCode = 1;
}
