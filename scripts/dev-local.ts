import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { connectPlatform } from '../backend/src/platform/store.js';
import { provisionLocalStaff } from './local-staff.js';
await mkdir('.local/mongodb', { recursive: true, mode: 0o700 });
const mongo = await MongoMemoryServer.create({
  instance: { dbPath: path.resolve('.local/mongodb'), storageEngine: 'wiredTiger' },
});
const uri = mongo.getUri();
const platform = await connectPlatform(uri, 'longwing_local');
await provisionLocalStaff(platform.store);
await platform.client.close();
console.info(
  'Using real local MongoDB. Data persists in .local/mongodb; backend/.env is unchanged.',
);
const child = spawn(
  process.execPath,
  ['node_modules/tsx/dist/cli.mjs', 'watch', 'scripts/dev.ts'],
  {
    stdio: 'inherit',
    env: {
      ...process.env,
      APP_ENV: 'local',
      NODE_ENV: 'development',
      MONGODB_URI: uri,
      MONGODB_DATABASE: 'longwing_local',
      PORT: '5003',
      HOST: '127.0.0.1',
      PUBLIC_ORIGIN: 'http://127.0.0.1:5003',
    },
  },
);
let stopping = false;
async function stop() {
  if (stopping) return;
  stopping = true;
  child.kill('SIGTERM');
  const timer = setTimeout(() => child.kill('SIGKILL'), 8000);
  timer.unref();
  if (child.exitCode === null)
    await new Promise<void>((resolve) => child.once('exit', () => resolve()));
  clearTimeout(timer);
  await mongo.stop({ doCleanup: false, force: false });
}
process.on('SIGINT', () => void stop());
process.on('SIGTERM', () => void stop());
child.once('exit', (code) => {
  if (!stopping)
    void stop().then(() => {
      process.exitCode = code ?? 1;
    });
});
