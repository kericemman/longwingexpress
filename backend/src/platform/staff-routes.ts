import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import type { PlatformStore, Staff } from './store.js';
import { hashPassword } from './auth.js';
import { WorkflowError } from './workflow.js';
const details = z.object({
  name: z.string().trim().min(2).max(100),
  email: z
    .string()
    .trim()
    .email()
    .max(254)
    .transform((value) => value.toLowerCase()),
});
const summary = (user: Staff) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  disabled: user.disabled,
  version: user.managementVersion ?? 0,
  enquiriesHandle: user.permissions?.enquiriesHandle === true,
});
export function staffRoutes(getStore: () => PlatformStore | undefined) {
  const router = Router();
  router.use('/admin/editors', (_req, res, next) => {
    if ((res.locals.staff as Staff).role !== 'admin')
      throw new WorkflowError(403, 'Administrator access is required.');
    res.set('Cache-Control', 'no-store');
    next();
  });
  router.get('/admin/editors', async (_req, res) => {
    const items = await getStore()!
      .users.find({ role: 'editor' })
      .sort({ name: 1 })
      .limit(200)
      .toArray();
    res.json({ items: items.map(summary) });
  });
  router.post('/admin/editors', async (req, res) => {
    const input = details
      .extend({
        password: z.string().min(14).max(128),
        enquiriesHandle: z.boolean().default(false),
      })
      .strict()
      .parse(req.body);
    const user: Staff = {
      _id: randomUUID(),
      name: input.name,
      email: input.email,
      role: 'editor',
      disabled: false,
      passwordHash: await hashPassword(input.password),
      permissions: { enquiriesHandle: input.enquiriesHandle },
      managementVersion: 1,
      accountHistory: [
        { action: 'created', actorId: (res.locals.staff as Staff)._id, at: new Date() },
      ],
    };
    try {
      await getStore()!.users.insertOne(user);
    } catch (error) {
      if ((error as { code?: number }).code === 11000)
        throw new WorkflowError(409, 'This email address is already registered.');
      throw error;
    }
    res.status(201).json(summary(user));
  });
  router.post('/admin/editors/:id', async (req, res) => {
    const id = z.string().uuid().parse(req.params.id);
    const input = details
      .extend({
        disabled: z.boolean(),
        version: z.number().int().min(0),
        enquiriesHandle: z.boolean(),
      })
      .strict()
      .parse(req.body);
    const store = getStore()!;
    let updated;
    try {
      updated = await store.users.findOneAndUpdate(
        {
          _id: id,
          role: 'editor',
          ...(input.version === 0
            ? { $or: [{ managementVersion: 0 }, { managementVersion: { $exists: false } }] }
            : { managementVersion: input.version }),
        },
        {
          $set: {
            name: input.name,
            email: input.email,
            disabled: input.disabled,
            'permissions.enquiriesHandle': input.enquiriesHandle,
          },
          $inc: { managementVersion: 1 },
          $push: {
            accountHistory: {
              action: input.disabled ? 'disabled' : 'updated',
              actorId: (res.locals.staff as Staff)._id,
              at: new Date(),
            },
          },
        },
        { returnDocument: 'after' },
      );
    } catch (error) {
      if ((error as { code?: number }).code === 11000)
        throw new WorkflowError(409, 'This email address is already registered.');
      throw error;
    }
    if (!updated)
      throw new WorkflowError(409, 'This editor changed or is unavailable. Reload the list.');
    // Revoke on any identity/access change, including reactivation of previously disabled accounts.
    await store.sessions.deleteMany({ userId: id });
    res.json(summary(updated));
  });
  return router;
}
