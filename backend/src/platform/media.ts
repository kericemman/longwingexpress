import { v2 as cloudinary } from 'cloudinary';
import { fileTypeFromBuffer } from 'file-type';
import { z } from 'zod';
import { randomUUID } from 'node:crypto';
import type { Env } from '../config/env.js';
import type { MediaAsset, PlatformStore, Staff } from './store.js';
import { WorkflowError } from './workflow.js';
export const mediaEvidenceSchema = z
  .object({
    alt: z.string().trim().min(3).max(300),
    source: z.string().trim().min(5).max(2000),
    creator: z.string().trim().min(2).max(200),
    licenceEvidence: z.string().trim().min(10).max(2000),
    permissionConfirmed: z.literal(true),
    scope: z.enum(['editorial', 'private-report', 'private-enquiry']).default('editorial'),
  })
  .strict();
export function mediaProvider(env: Env) {
  const configured = !!(
    env.CLOUDINARY_CLOUD_NAME &&
    env.CLOUDINARY_API_KEY &&
    env.CLOUDINARY_API_SECRET
  );
  // Explicit per-operation config avoids SDK globals crossing environments.
  const config = {
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  };
  return {
    async upload(buffer: Buffer, id: string) {
      if (!configured)
        throw new WorkflowError(503, 'Image upload requires the configured Cloudinary account.');
      const type = await fileTypeFromBuffer(buffer);
      if (!type || !['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(type.mime))
        throw new WorkflowError(400, 'Choose a genuine JPEG, PNG, WebP or AVIF image.');
      const result = await new Promise<{ public_id: string }>((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            ...config,
            type: 'authenticated',
            resource_type: 'image',
            public_id: `${env.MEDIA_NAMESPACE}/editor/${id}`,
            overwrite: false,
            format: 'webp',
            transformation: [{ width: 2400, height: 2400, crop: 'limit', quality: 'auto' }],
          },
          (error, result) =>
            error || !result
              ? reject(
                  new WorkflowError(
                    502,
                    'Image upload failed. Check the Cloudinary configuration and try again.',
                  ),
                )
              : resolve(result),
        );
        stream.end(buffer);
      });
      return result.public_id;
    },
    async bytes(publicId: string) {
      if (!configured || !publicId.startsWith(`${env.MEDIA_NAMESPACE}/editor/`))
        throw new WorkflowError(503, 'Image delivery is unavailable.');
      const url = cloudinary.url(publicId, {
        ...config,
        type: 'authenticated',
        resource_type: 'image',
        sign_url: true,
        format: 'webp',
      });
      const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
      if (!response.ok || !response.headers.get('content-type')?.startsWith('image/'))
        throw new WorkflowError(502, 'Image delivery is unavailable.');
      return Buffer.from(await response.arrayBuffer());
    },
  };
}
export async function registerMedia(
  store: PlatformStore,
  user: Staff,
  evidence: z.infer<typeof mediaEvidenceSchema>,
  fields: Pick<MediaAsset, 'provider'> & Partial<Pick<MediaAsset, 'url' | 'publicId'>>,
  id = randomUUID(),
) {
  const record: MediaAsset = {
    _id: id,
    ownerId: user._id,
    ...evidence,
    ...fields,
    createdAt: new Date(),
  };
  await store.media.insertOne(record);
  return { id, src: `/api/v1/media/${id}`, alt: evidence.alt };
}
