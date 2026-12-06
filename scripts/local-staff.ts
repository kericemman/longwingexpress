import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { randomBytes, randomUUID } from 'node:crypto';
import { hashPassword, verifyPassword } from '../backend/src/platform/auth.js';
import type { PlatformStore } from '../backend/src/platform/store.js';
export async function provisionLocalStaff(store: PlatformStore) {
  if (store.db.databaseName !== 'longwing_local')
    throw new Error('Development setup requires longwing_local.');
  const accessFile = '.local/staff-access.txt';
  let existing = '';
  try {
    existing = await readFile(accessFile, 'utf8');
  } catch {
    /* First setup. */
  }
  const entries: string[] = [];
  for (const role of ['editor', 'admin'] as const) {
    const email = `${role}@longwing.local`;
    const match = existing.match(
      new RegExp(`${role.toUpperCase()}\\nEmail: [^\\n]+\\nPassword: ([^\\n]+)`),
    );
    const password = match?.[1] ?? randomBytes(24).toString('base64url');
    const user = await store.users.findOne({ email });
    if (user) {
      if (!match || !(await verifyPassword(password, user.passwordHash)))
        throw new Error(
          'Development account already exists with different credentials. Use a deliberate reset; existing accounts were not changed.',
        );
    } else {
      await store.users.insertOne({
        _id: randomUUID(),
        email,
        name: `Development ${role}`,
        role,
        passwordHash: await hashPassword(password),
        disabled: false,
        permissions: { enquiriesHandle: role === 'admin' },
      });
    }
    await store.users.updateOne(
      { email },
      { $set: { 'permissions.enquiriesHandle': role === 'admin' } },
    );
    entries.push(`${role.toUpperCase()}\nEmail: ${email}\nPassword: ${password}`);
  }
  await store.users.updateMany({ role: 'approver' }, { $set: { disabled: true } });
  await mkdir('.local', { recursive: true, mode: 0o700 });
  await writeFile(
    accessFile,
    `DEVELOPMENT ACCESS ONLY\n\nSign in at http://localhost:5003/admin\n\n${entries.join('\n\n')}\n\nUse separate browser sessions, or sign out before switching accounts. These accounts are not production staff appointments.\n`,
    { mode: 0o600 },
  );
  console.info(
    'Development staff accounts verified. Credentials are in .local/staff-access.txt (not logged).',
  );
}
