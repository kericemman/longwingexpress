import { config } from 'dotenv';
import { v2 as cloudinary } from 'cloudinary';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

config({ path: resolve('backend/.env'), quiet: true });
const credentials = {
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
};
if (!credentials.cloud_name || !credentials.api_key || !credentials.api_secret) {
  throw new Error('Cloudinary configuration is incomplete');
}
// Explicit public-site allowlist. Logo and gen.jpg included at the user’s express direction.
// Rights evidence is tracked separately in the asset register. Never include private CMS media.
const files = [
  'long-wing-logo.jpg',
  'gen.jpg',
  'service-air-freight-freepik.jpg',
  'service-air-charter-freepik.jpg',
  'service-aircraft-leasing-freepik.jpg',
  'aviation-ramp.svg',
  'cargo-plane-photo.jpg',
  'general-freight-photo.jpg',
  'temperature-cargo-photo.webp',
  'urgent-cargo-photo.jpg',
  'nairobi-city-photo.jpg',
  'port-sudan-city-photo.jpg',
  'juba-city-photo.jpg',
  'mogadishu-city-photo.jpg',
  'ndjamena-city-photo.jpg',
  'bangkok-city-photo.jpg',
];
const records: Record<
  string,
  { publicId: string; version: number; url: string; bytes: number; sha256: string }
> = JSON.parse(await readFile('docs/phase-10/assets/cloudinary-site-images.json', 'utf8'));
for (const file of files) {
  const path = resolve('frontend/public/assets', file);
  const sha256 = createHash('sha256')
    .update(await readFile(path))
    .digest('hex');
  if (records[file]?.sha256 === sha256) continue;
  const publicId = `longwing/site/${file.replace(/\.[^.]+$/, '')}-${sha256.slice(0, 16)}`;
  try {
    const result = await cloudinary.uploader.upload(path, {
      ...credentials,
      public_id: publicId,
      resource_type: 'image',
      type: 'upload',
      overwrite: false,
      unique_filename: false,
    });
    records[file] = {
      publicId,
      version: result.version,
      bytes: result.bytes,
      sha256,
      url: cloudinary.url(publicId, {
        cloud_name: credentials.cloud_name,
        secure: true,
        version: result.version,
        fetch_format: file.endsWith('.svg') ? 'svg' : 'auto',
        quality: 'auto',
        width: 1600,
        crop: 'limit',
      }),
    };
    console.log(`Uploaded ${file}`);
  } catch {
    throw new Error(`Upload failed for ${file}; credentials and provider details omitted`);
  }
}
await writeFile(
  'docs/phase-10/assets/cloudinary-site-images.json',
  JSON.stringify(records, null, 2) + '\n',
);
await writeFile(
  'frontend/src/content/site-images.ts',
  '// Public site assets; rights status is recorded in docs/ASSET-REGISTER.csv. Private CMS media uses authorized endpoints.\nexport const siteImages = ' +
    JSON.stringify(
      Object.fromEntries(Object.entries(records).map(([name, data]) => [name, data.url])),
      null,
      2,
    ) +
    ' as const;\n',
);
