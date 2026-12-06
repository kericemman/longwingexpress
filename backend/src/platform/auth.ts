import { randomBytes, scrypt, timingSafeEqual, createHash } from 'node:crypto';
import type { Request } from 'express';
const options = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
function derive(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) =>
    scrypt(password, salt, 64, options, (err, key) => (err ? reject(err) : resolve(key))),
  );
}
export async function hashPassword(password: string) {
  const salt = randomBytes(24).toString('hex');
  return `${salt}:${(await derive(password, salt)).toString('hex')}`;
}
export async function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(':');
  if (!salt || !hash) return false;
  const expected = Buffer.from(hash, 'hex');
  const actual = await derive(password, salt);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
export const tokenHash = (token: string) => createHash('sha256').update(token).digest('hex');
export const canHandleEnquiries = (user: {
  role: string;
  permissions?: { enquiriesHandle?: boolean };
}) => user.permissions?.enquiriesHandle === true;
export function cookieToken(req: Request) {
  const cookie = req.headers.cookie
    ?.split(';')
    .map((v) => v.trim())
    .find((v) => v.startsWith('lw_session='));
  return cookie?.slice('lw_session='.length);
}
export const publicStaff = (user: {
  _id: string;
  name: string;
  role: string;
  permissions?: { enquiriesHandle?: boolean };
}) => ({
  id: user._id,
  name: user.name,
  role: user.role,
  permissions: { enquiriesHandle: canHandleEnquiries(user) },
});
