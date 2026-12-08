import { randomUUID } from 'node:crypto';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { config } from 'dotenv';
import { MongoClient } from 'mongodb';
import { parseEnv } from '../config/env.js';
import { hashPassword } from '../platform/auth.js';
import type { Staff } from '../platform/store.js';

const envPath = '/etc/longwing/production.env';
if (process.argv.includes('--help') || process.argv.includes('help')) {
  console.log(
    'Run staff:setup:production in an interactive terminal to provision one admin/editor account.',
  );
  process.exit(0);
}
config({ path: envPath, quiet: true, override: true });

function fail(message: string): never {
  throw new Error(message);
}

if (process.env.NODE_ENV !== 'production' || process.env.APP_ENV !== 'production')
  fail('Production staff setup requires NODE_ENV=production and APP_ENV=production.');

const env = parseEnv(process.env);
if (
  env.APP_ENV !== 'production' ||
  env.NODE_ENV !== 'production' ||
  env.MONGODB_DATABASE !== 'longwing_production' ||
  !env.MONGODB_URI
)
  fail('Production staff setup requires the configured longwing_production database.');
if (!stdin.isTTY || !stdout.isTTY) fail('Run this command in an interactive terminal.');

let prompts: ReturnType<typeof createInterface> | undefined;
let client: MongoClient | undefined;
try {
  prompts = createInterface({ input: stdin, output: stdout });
  const name = (await prompts.question('Staff name: ')).trim();
  const email = (await prompts.question('Staff email: ')).trim().toLowerCase();
  const role = (await prompts.question('Role (admin/editor): ')).trim();
  if (name.length < 2 || name.length > 100) fail('Enter a name between 2 and 100 characters.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254)
    fail('Enter a valid email address.');
  if (role !== 'admin' && role !== 'editor') fail('Role must be admin or editor.');
  const enquiryGrant =
    (await prompts.question(
      'Grant access to enquiries and customer contact data? Type YES to grant: ',
    )) === 'YES';

  // readline's line-mode listener conflicts with raw hidden input. Close it
  // before switching the terminal to raw mode, then recreate it for consent.
  prompts.close();
  prompts = undefined;
  const password = await hiddenPassword('Password (hidden): ');
  const confirmation = await hiddenPassword('Confirm password (hidden): ');
  if (password.length < 14 || password.length > 200)
    fail('Use a password between 14 and 200 characters.');
  if (password !== confirmation) fail('Passwords do not match.');

  prompts = createInterface({ input: stdin, output: stdout });
  console.log('Connecting to the production database…');
  client = new MongoClient(env.MONGODB_URI, {
    serverSelectionTimeoutMS: 8000,
    connectTimeoutMS: 8000,
    timeoutMS: 15_000,
    maxPoolSize: 1,
  });
  await client.connect();
  const db = client.db('longwing_production');
  await db.command({ ping: 1 });
  const staff = db.collection<Staff>('staff');
  console.log('Checking staff account constraints…');
  const emailIndex = (await staff.listIndexes({ timeoutMS: 10_000 }).toArray()).find(
    (index) => index.key.email === 1 && index.unique === true,
  );
  if (!emailIndex)
    fail('The unique staff email index is missing; run the application migrations first.');
  if (await staff.findOne({ email }, { projection: { _id: 1 }, timeoutMS: 10_000 }))
    fail('A staff account with this email already exists. No account was changed.');

  console.log(`\nCreate ${role} account for ${email} in longwing_production?`);
  if (
    (await prompts.question('Type CREATE PRODUCTION STAFF to continue: ')) !==
    'CREATE PRODUCTION STAFF'
  )
    fail('Confirmation did not match. No account was created.');

  const account: Staff = {
    _id: randomUUID(),
    email,
    name,
    role,
    passwordHash: await hashPassword(password),
    disabled: false,
    permissions: { enquiriesHandle: enquiryGrant },
  };
  console.log('Creating the confirmed staff account…');
  await staff.insertOne(account);
  console.log(
    `Created ${role} account ${email}. Enquiry access: ${enquiryGrant ? 'granted' : 'not granted'}.`,
  );
} catch (error) {
  if (error instanceof Error && error.message.startsWith('E11000'))
    console.error('A staff account with this email already exists. No account was changed.');
  else if (error instanceof Error) console.error(error.message);
  process.exitCode = 1;
} finally {
  prompts?.close();
  await client?.close();
}

async function hiddenPassword(prompt: string): Promise<string> {
  stdout.write(prompt);
  stdin.setRawMode(true);
  stdin.resume();
  return await new Promise((resolve, reject) => {
    let value = '';
    const finish = (error?: Error) => {
      stdin.setRawMode(false);
      stdin.pause();
      stdin.removeListener('data', onData);
      stdout.write('\n');
      if (error) reject(error);
      else resolve(value);
    };
    const onData = (chunk: Buffer) => {
      for (const char of chunk.toString('utf8')) {
        if (char === '\u0003') return finish(new Error('Cancelled.'));
        if (char === '\r' || char === '\n') return finish();
        if (char === '\u007f' || char === '\b') value = value.slice(0, -1);
        else if (char >= ' ' && char !== '\u007f') value += char;
      }
    };
    stdin.on('data', onData);
  });
}
