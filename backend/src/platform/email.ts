import { randomUUID } from 'node:crypto';
import { Resend } from 'resend';
import { z } from 'zod';
import type { RequestHandler } from 'express';
import { emailSenderAddressSchema, emailSenderNameSchema, type Env } from '../config/env.js';
import type { PlatformStore } from './store.js';
import type { EmailJob, EnquiryRecord } from './enquiries.js';
import { canDeliverEmail } from '../services/integration-policy.js';
export type EmailPayload = {
  from: string;
  to: string;
  subject: string;
  text: string;
  html?: string;
};
export type EmailTransport = (
  payload: EmailPayload,
  key: string,
) => Promise<{ id?: string; retryable?: boolean; code?: string }>;
export function formatEmailSender(address: string, displayName: string): string {
  const addressResult = emailSenderAddressSchema.safeParse(address);
  const nameResult = emailSenderNameSchema.safeParse(displayName);
  if (!addressResult.success || !nameResult.success)
    throw new Error('Invalid email sender configuration.');
  const safeAddress = addressResult.data;
  const safeName = nameResult.data;
  const parsed = /^(?:([^<>]+?)\s*<([^<>]+)>|([^<>]+))$/u.exec(safeAddress);
  if (!parsed) throw new Error('Invalid email sender configuration.');
  const mailbox = (parsed[2] ?? parsed[3] ?? '').trim();
  const phrase = /^[\p{L}\p{N}]+(?:[ .'-][\p{L}\p{N}]+)*$/u.test(safeName)
    ? safeName
    : `"${safeName.replaceAll('\\', '\\\\').replaceAll('"', '\\"')}"`;
  return `${phrase} <${mailbox}>`;
}
export function resendTransport(env: Env): EmailTransport {
  return async (payload, key) => {
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
          'Idempotency-Key': key,
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(20000),
      });
      const data = await response.json();
      if (response.ok && typeof data.id === 'string') return { id: data.id };
      return {
        retryable:
          response.status === 429 ||
          response.status >= 500 ||
          data.name === 'concurrent_idempotent_requests',
        code:
          response.status === 429
            ? 'RATE_LIMITED'
            : response.status >= 500
              ? 'PROVIDER_UNAVAILABLE'
              : 'PROVIDER_REJECTED',
      };
    } catch {
      return { retryable: true, code: 'NETWORK_UNCERTAIN' };
    }
  };
}
export function emailTemplate(
  record: EnquiryRecord,
  job: EmailJob,
  origin: string,
  senderName = 'Longwing Express',
): EmailPayload {
  const isAdminUpdate = job.kind === 'notification';
  const heading = isAdminUpdate ? 'New customer enquiry' : 'We received your enquiry';
  const body = isAdminUpdate
    ? `A new ${record.input.service.replaceAll('-', ' ')} request is ready for review. Reference: ${record.reference}.`
    : `Thank you for contacting Long Wing Express. We have received your request and our cargo team will review it. Keep this reference for follow-up: ${record.reference}.`;
  return {
    from: formatEmailSender(job.from, senderName),
    to: job.to,
    subject: isAdminUpdate
      ? `New Long Wing enquiry · ${record.reference}`
      : `Long Wing Express · enquiry received · ${record.reference}`,
    text: isAdminUpdate
      ? `A ${record.input.service} enquiry has been durably accepted.\nReference: ${record.reference}\nReview it in the authorized workspace: ${origin}/admin/enquiries\nCustomer and shipment details are available only after signing in.`
      : `Your enquiry has been received. Thank you for contacting Long Wing Express. Our team will review your request and contact you about the next steps.\nReference: ${record.reference}\nThis acknowledgement does not confirm a price, aircraft availability, shipment acceptance or a booking.\nFor emergency or specialised requests, this form is not an emergency response channel.`,
    html: brandedEmail(
      heading,
      body,
      isAdminUpdate ? `${origin}/admin/enquiries` : origin,
      isAdminUpdate ? 'Review enquiry' : 'Visit Long Wing Express',
      { showUnsubscribe: false },
    ),
  };
}
const escapeHtml = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (character) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]!,
  );
export function brandedEmail(
  heading: string,
  copy: string,
  url: string,
  action: string,
  options: { showUnsubscribe?: boolean } = {},
) {
  const unsubscribe = options.showUnsubscribe
    ? '<br>To stop receiving updates, email <a href="mailto:info@longwingexpress.com?subject=Unsubscribe%20from%20Long%20Wing%20updates" style="color:#0c8544">info@longwingexpress.com</a>.'
    : '';
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;background:#f3f5f3;font-family:Inter,Arial,sans-serif;color:#10221a"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center" style="padding:32px 16px"><table role="presentation" width="600" cellspacing="0" cellpadding="0" style="width:100%;max-width:600px;background:#ffffff"><tr><td style="height:6px;background:#0c8544"></td></tr><tr><td style="padding:32px"><p style="margin:0 0 20px;color:#0c8544;font-size:12px;font-weight:700;letter-spacing:1.6px">LONG WING EXPRESS</p><h1 style="margin:0 0 14px;font-size:26px;line-height:1.25;color:#10221a">${escapeHtml(heading)}</h1><p style="margin:0 0 24px;color:#506158;font-size:15px;line-height:1.7">${escapeHtml(copy)}</p><a href="${escapeHtml(url)}" style="display:inline-block;background:#0c8544;color:#ffffff;text-decoration:none;padding:12px 18px;font-size:14px;font-weight:700">${escapeHtml(action)}</a><p style="margin:28px 0 0;border-top:1px solid #e4e9e6;padding-top:18px;color:#7b8881;font-size:12px;line-height:1.6">Cargo solutions everywhere · Nairobi, Kenya${unsubscribe}</p></td></tr></table></td></tr></table></body></html>`;
}

export async function processMailingJobs(
  env: Env,
  store: PlatformStore,
  transport: EmailTransport = resendTransport(env),
  limit = 50,
) {
  if (env.EMAIL_DELIVERY_ENABLED !== 'true') return { processed: 0, disabled: true };
  let processed = 0;
  for (let index = 0; index < limit; index++) {
    const now = new Date();
    const job = await store.mailingJobs.findOneAndUpdate(
      { status: { $in: ['queued', 'retry'] }, nextAttemptAt: { $lte: now } },
      { $set: { status: 'processing' } },
      { returnDocument: 'after' },
    );
    if (!job) break;
    if (!canDeliverEmail(env, job.to)) {
      await store.mailingJobs.updateOne({ _id: job._id }, { $set: { status: 'blocked' } });
      processed++;
      continue;
    }
    const attempts = job.attempts + 1;
    const result = await transport(
      {
        from: formatEmailSender(job.from, env.NEWSLETTER_EMAIL_FROM_NAME),
        to: job.to,
        subject: job.subject,
        text: `${job.title}\n\n${job.summary}\n\n${job.url}`,
        html: brandedEmail(
          job.title,
          job.summary,
          job.url,
          job.kind === 'article' ? 'Read article' : 'Explore insights',
          { showUnsubscribe: true },
        ),
      },
      `longwing/mailing/${job._id}`,
    );
    await store.mailingJobs.updateOne(
      { _id: job._id },
      result.id
        ? { $set: { status: 'sent', attempts } }
        : {
            $set: {
              status: result.retryable && attempts < 6 ? 'retry' : 'attention',
              attempts,
              nextAttemptAt: new Date(Date.now() + Math.min(3600000, 30000 * 2 ** attempts)),
            },
          },
    );
    processed++;
  }
  return { processed, disabled: false };
}
const stateRank: Record<string, number> = {
  sent: 1,
  delivery_delayed: 2,
  delivered: 3,
  failed: 4,
  bounced: 5,
  complained: 6,
};
export async function reconcileEmailEvents(store: PlatformStore, providerId: string) {
  const events = await store.emailEvents.find({ providerId }).sort({ at: 1 }).toArray();
  for (const event of events) {
    const status = event.type.replace('email.', '');
    const rank = stateRank[status];
    if (!rank) continue;
    const lower = Object.entries(stateRank)
      .filter(([, n]) => n < rank)
      .map(([s]) => s);
    await store.enquiries.updateMany(
      { 'jobs.providerId': providerId },
      { $set: { 'jobs.$[job].status': status as EmailJob['status'] } },
      {
        arrayFilters: [
          { 'job.providerId': providerId, 'job.status': { $in: ['processing', ...lower] } },
        ],
      },
    );
  }
}
export async function processEmailJobs(
  env: Env,
  store: PlatformStore,
  transport: EmailTransport = resendTransport(env),
  limit = 20,
) {
  if (env.EMAIL_DELIVERY_ENABLED !== 'true') return { processed: 0, disabled: true };
  let processed = 0;
  for (let index = 0; index < limit; index++) {
    const now = new Date(),
      lockId = randomUUID();
    const due = {
      $or: [
        { status: { $in: ['queued', 'retry'] }, nextAttemptAt: { $lte: now } },
        { status: 'processing', lockedUntil: { $lte: now } },
      ],
    };
    const record = await store.enquiries.findOneAndUpdate(
      { expiresAt: { $gt: now }, jobs: { $elemMatch: due } },
      {
        $set: {
          'jobs.$.status': 'processing',
          'jobs.$.lockId': lockId,
          'jobs.$.lockedUntil': new Date(now.getTime() + 120000),
        },
      },
      { returnDocument: 'after' },
    );
    if (!record) break;
    const job = record.jobs.find((j) => j.lockId === lockId)!;
    const filter = { _id: record._id, 'jobs.lockId': lockId };
    const update = async (change: Record<string, unknown>) =>
      store.enquiries.updateOne(filter, {
        $set: Object.fromEntries(
          Object.entries(change).map(([key, value]) => [`jobs.$.${key}`, value]),
        ),
      });
    if (!job.to || !canDeliverEmail(env, job.to)) {
      await update({ status: 'blocked', errorCode: 'RECIPIENT_NOT_ALLOWED' });
      processed++;
      continue;
    }
    if (job.firstAttemptAt && now.getTime() - job.firstAttemptAt.getTime() >= 23 * 3600000) {
      await update({ status: 'attention', errorCode: 'IDEMPOTENCY_WINDOW_EXPIRED' });
      processed++;
      continue;
    }
    const attempts = job.attempts + 1;
    await update({ attempts, firstAttemptAt: job.firstAttemptAt ?? now });
    const outcome = await transport(
      emailTemplate(record, job, env.PUBLIC_ORIGIN, env.EMAIL_FROM_NAME),
      `longwing/${record._id}/${job.id}`,
    );
    if (outcome.id) {
      await update({ status: 'sent', providerId: outcome.id, errorCode: '' });
      await reconcileEmailEvents(store, outcome.id);
    } else {
      await update({
        status: outcome.retryable && attempts < 6 ? 'retry' : 'attention',
        errorCode: outcome.code ?? 'PROVIDER_ERROR',
        nextAttemptAt: new Date(Date.now() + Math.min(3600000, 30000 * 2 ** attempts)),
      });
    }
    processed++;
  }
  return { processed, disabled: false };
}
export function resendWebhook(env: Env, getStore: () => PlatformStore | undefined): RequestHandler {
  return async (req, res) => {
    const store = getStore();
    if (!store || !env.RESEND_WEBHOOK_SECRET) {
      res.status(503).json({ accepted: false });
      return;
    }
    let event: unknown;
    try {
      event = new Resend(env.RESEND_API_KEY ?? 'webhook-only').webhooks.verify({
        payload: (req.body as Buffer).toString('utf8'),
        headers: {
          id: req.get('svix-id') ?? '',
          timestamp: req.get('svix-timestamp') ?? '',
          signature: req.get('svix-signature') ?? '',
        },
        webhookSecret: env.RESEND_WEBHOOK_SECRET,
      });
    } catch {
      res.status(400).json({ accepted: false });
      return;
    }
    const parsed = z
      .object({
        type: z.string(),
        created_at: z.iso.datetime(),
        data: z.object({ email_id: z.string().min(1).max(200) }),
      })
      .safeParse(event);
    const id = req.get('svix-id');
    if (!parsed.success || !id || id.length > 200) {
      res.status(400).json({ accepted: false });
      return;
    }
    if (!stateRank[parsed.data.type.replace('email.', '')]) {
      res.status(202).json({ accepted: true });
      return;
    }
    await store.emailEvents.updateOne(
      { _id: id },
      {
        $setOnInsert: {
          providerId: parsed.data.data.email_id,
          type: parsed.data.type,
          at: new Date(parsed.data.created_at),
          expiresAt: new Date(Date.now() + 30 * 86400000),
        },
      },
      { upsert: true },
    );
    await reconcileEmailEvents(store, parsed.data.data.email_id);
    res.status(202).json({ accepted: true });
  };
}
