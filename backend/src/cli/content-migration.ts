import { createCipheriv, createHash, randomBytes } from 'node:crypto';
import { chmod, mkdir, open, readFile, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { config } from 'dotenv';
import { MongoClient, type Document } from 'mongodb';
import { EJSON } from 'bson';
import { contentSchemas, type ContentModule } from '@longwing/shared';
import { v2 as cloudinary } from 'cloudinary';

const collections = [
  'articles',
  'statistics',
  'team',
  'case-studies',
  'reports',
  'partners',
  'testimonials',
  'media',
  'report-files',
  'site-settings',
] as const;
type CollectionName = (typeof collections)[number];
type MigrationRecord = Document & { _id: string };
const records = (db: ReturnType<MongoClient['db']>, name: string) =>
  db.collection<MigrationRecord>(name);
type ContentBundle = {
  format: 'longwing-content-migration';
  version: 1;
  source: {
    database: 'longwing_local';
    exportedAt: string;
    mediaNamespace: string;
    cloudinaryCloudName: string;
  };
  staffReferences: Record<string, string>;
  collections: Partial<Record<CollectionName, MigrationRecord[]>>;
};
type Manifest = {
  bundleHash: string;
  createdAt: string;
  inserted: Partial<Record<CollectionName, { _id: string; sha256: string }[]>>;
};

const [action, ...args] = process.argv.slice(2);
const flags = new Map(
  args
    .filter((arg) => arg.startsWith('--'))
    .map((arg) => {
      const [key, ...value] = arg.slice(2).split('=');
      return [key!, value.join('=') || 'true'];
    }),
);
const flag = (name: string) => flags.get(name);
const fail = (message: string): never => {
  throw new Error(message);
};

try {
  if (action === 'help' || action === '--help') {
    console.log(
      'content:migration inventory [--target=local|production]\ncontent:migration export --out=.local/content.ejson [--collections=articles,...] [--include-drafts=true] [--include-private-reports=true] [--include-testimonial-pii=true]\ncontent:migration transfer-media --bundle=PATH --out=.local/content-production.ejson --target=production\ncontent:migration dry-run --bundle=PATH --target=production\ncontent:migration apply --bundle=PATH --target=production\ncontent:migration rollback --target=production --backup-dir=/var/backups/longwing-content/...',
    );
  } else if (
    !action ||
    !['inventory', 'export', 'transfer-media', 'dry-run', 'apply', 'rollback'].includes(action)
  )
    fail('Use inventory, export, dry-run, apply or rollback.');
  else if (action === 'rollback') await rollback();
  else if (action === 'inventory') await inventory();
  else if (action === 'export') await exportBundle();
  else if (action === 'transfer-media') await transferMedia();
  else await importBundle(action === 'apply');
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Content migration failed.');
  process.exitCode = 1;
}

function configuredPath() {
  return (
    flag('env-file') ??
    (flag('target') === 'production' ? '/etc/longwing/production.env' : 'backend/.env')
  );
}

async function openDatabase(expected: 'local' | 'production') {
  config({ path: configuredPath(), quiet: true, override: true });
  const isProduction = expected === 'production';
  if (process.env.APP_ENV !== (isProduction ? 'production' : 'local'))
    fail(`Set APP_ENV=${isProduction ? 'production' : 'local'} in the selected environment file.`);
  if (isProduction && process.env.NODE_ENV !== 'production')
    fail('Production migration requires NODE_ENV=production.');
  const database = process.env.MONGODB_DATABASE ?? (isProduction ? '' : 'longwing_local');
  if (database !== (isProduction ? 'longwing_production' : 'longwing_local'))
    fail(`The selected database must be longwing_${expected}.`);
  const uri = process.env.MONGODB_URI;
  if (!uri) fail('MongoDB URI is missing in the selected environment file.');
  const client = new MongoClient(uri!, { serverSelectionTimeoutMS: 8000, maxPoolSize: 2 });
  try {
    await client.connect();
    const db = client.db(database);
    await db.command({ ping: 1 });
    return { client, db };
  } catch {
    await client.close();
    return fail('MongoDB connection failed. Check the selected environment and network access.');
  }
}

function selectedCollections(): CollectionName[] {
  const defaults = collections.filter((name) => name !== 'testimonials').join(',');
  const selected = (flag('collections') ?? defaults).split(',').map((v) => v.trim());
  if (!selected.length || selected.some((name) => !collections.includes(name as CollectionName)))
    fail(`Collections must be selected from: ${collections.join(', ')}.`);
  return [...new Set(selected as CollectionName[])];
}

async function inventory() {
  const { client, db } = await openDatabase(
    flag('target') === 'production' ? 'production' : 'local',
  );
  try {
    const result: Record<string, unknown> = {};
    const known = [
      'staff',
      'sessions',
      'articles',
      'statistics',
      'team',
      'case-studies',
      'reports',
      'partners',
      'testimonials',
      'testimonial-invites',
      'report-files',
      'site-settings',
      'enquiries',
      'email-events',
      'subscribers',
      'mailing-jobs',
      'media',
    ];
    const discovered = await db.listCollections({}, { nameOnly: true }).toArray();
    const names = [...new Set([...known, ...discovered.map((entry) => entry.name)])].sort();
    for (const name of names) {
      const collection = records(db, name);
      const total = await collection.countDocuments();
      const states = await collection
        .aggregate([
          { $group: { _id: { $ifNull: ['$state', '$classification'] }, count: { $sum: 1 } } },
        ])
        .toArray();
      const keys =
        name === 'articles' || name === 'statistics'
          ? { draft: 'draft.slug', public: 'live.slug', media: 'liveMediaIds' }
          : name === 'media'
            ? { owner: 'ownerId', scope: 'scope', cloudinary: 'publicId' }
            : name === 'report-files'
              ? { owner: 'ownerId', cloudinary: 'publicId', classification: 'classification' }
              : ['team', 'case-studies', 'reports', 'partners', 'testimonials'].includes(name)
                ? { draft: 'draft.slug', public: 'live.slug', media: 'liveMediaIds' }
                : name === 'site-settings'
                  ? { linkedFile: 'fileId', editor: 'updatedBy' }
                  : {};
      const relationshipCounts = Object.fromEntries(
        await Promise.all(
          Object.entries(keys).map(async ([name, field]) => [
            name,
            await collection.countDocuments({ [field]: { $exists: true } }),
          ]),
        ),
      );
      result[name] = {
        total,
        states: Object.fromEntries(
          states.map((row: Document) => [String(row._id ?? 'unclassified'), row.count]),
        ),
        relationships: relationshipCounts,
      };
    }
    console.log(
      JSON.stringify(
        { database: db.databaseName, generatedAt: new Date().toISOString(), collections: result },
        null,
        2,
      ),
    );
  } finally {
    await client.close();
  }
}

async function exportBundle() {
  if (!flag('out')) fail('Set --out=PATH for the protected migration bundle.');
  const { client, db } = await openDatabase('local');
  try {
    const selected = selectedCollections();
    if (selected.includes('testimonials') && flag('include-testimonial-pii') !== 'true')
      fail(
        'Testimonial records include client email and consent data. Add --include-testimonial-pii=true only after verifying the migration basis.',
      );
    if (selected.includes('reports') && flag('include-private-reports') !== 'true')
      console.info(
        'Private reports are excluded; only published reports with public visibility are exported.',
      );
    const bundle: ContentBundle = {
      format: 'longwing-content-migration',
      version: 1,
      source: {
        database: 'longwing_local',
        exportedAt: new Date().toISOString(),
        mediaNamespace: process.env.MEDIA_NAMESPACE ?? 'longwing/local',
        cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME ?? '',
      },
      staffReferences: {},
      collections: {},
    };
    for (const name of selected.filter(
      (item) => !['media', 'report-files', 'site-settings'].includes(item),
    )) {
      let filter: Document = { state: 'published', live: { $exists: true } };
      if (flag('include-drafts') === 'true') filter = { state: { $ne: 'trashed' } };
      if (name === 'reports' && flag('include-private-reports') !== 'true') {
        filter =
          flag('include-drafts') === 'true'
            ? {
                state: { $ne: 'trashed' },
                $or: [{ 'live.visibility': 'public' }, { 'draft.visibility': 'public' }],
              }
            : { state: 'published', 'live.visibility': 'public' };
      }
      const rows = await records(db, name).find(filter).toArray();
      bundle.collections[name] = rows;
    }
    if (selected.includes('site-settings')) {
      const row = await records(db, 'site-settings').findOne({ _id: 'company-profile' });
      bundle.collections['site-settings'] = row ? [row] : [];
    }
    const documentRefs = Object.values(bundle.collections).flatMap((docs) => docs ?? []);
    const mediaIds = new Set<string>();
    const reportFileIds = new Set<string>();
    const staffIds = new Set<string>();
    for (const doc of documentRefs) collectReferences(doc, mediaIds, reportFileIds, staffIds);
    if (mediaIds.size && !selected.includes('media'))
      fail(
        'Selected content references media. Include the media collection so image authorization records migrate with it.',
      );
    if (reportFileIds.size && !selected.includes('report-files'))
      fail(
        'Selected content references report files. Include report-files so access controls and file records migrate with it.',
      );
    if (selected.includes('media')) {
      const ids = [...mediaIds];
      const assets = ids.length
        ? await records(db, 'media')
            .find({ _id: { $in: ids } })
            .toArray()
        : [];
      const transferableAssets = assets.filter((asset) => asset.scope !== 'private-enquiry');
      bundle.collections.media = transferableAssets;
      for (const asset of transferableAssets)
        if (typeof asset.ownerId === 'string') staffIds.add(asset.ownerId);
    }
    if (selected.includes('report-files')) {
      const ids = [...reportFileIds];
      const files = ids.length
        ? await records(db, 'report-files')
            .find({ _id: { $in: ids } })
            .toArray()
        : [];
      const transferableFiles =
        flag('include-private-reports') === 'true'
          ? files
          : files.filter((file) => file.classification === 'public');
      bundle.collections['report-files'] = transferableFiles;
      for (const file of transferableFiles)
        if (typeof file.ownerId === 'string') staffIds.add(file.ownerId);
    }
    const staff = staffIds.size
      ? await records(db, 'staff')
          .find({ _id: { $in: [...staffIds] } }, { projection: { _id: 1, email: 1 } })
          .toArray()
      : [];
    bundle.staffReferences = Object.fromEntries(
      staff.map((user) => [String(user._id), String(user.email).toLowerCase()]),
    );
    const contents = EJSON.stringify(bundle, { relaxed: false });
    validateBundle(contents);
    const digest = sha(contents);
    const output = path.resolve(flag('out')!);
    const checksumPath = `${output}.sha256`;
    const checksum = `${digest}  ${path.basename(output)}\n`;
    await mkdir(path.dirname(output), { recursive: true, mode: 0o700 });
    let createdBundle = false;
    let createdChecksum = false;
    try {
      const bundleFile = await open(output, 'wx', 0o600);
      createdBundle = true;
      try {
        await bundleFile.writeFile(contents);
        await bundleFile.sync();
      } finally {
        await bundleFile.close();
      }
      await chmod(output, 0o600);
      const checksumFile = await open(checksumPath, 'wx', 0o600);
      createdChecksum = true;
      try {
        await checksumFile.writeFile(checksum);
        await checksumFile.sync();
      } finally {
        await checksumFile.close();
      }
      await chmod(checksumPath, 0o600);

      const writtenContents = await readFile(output, 'utf8');
      const writtenChecksum = await readFile(checksumPath, 'utf8');
      validateBundle(writtenContents);
      if (sha(writtenContents) !== digest || writtenChecksum !== checksum)
        fail('Export checksum verification failed. The incomplete bundle was removed.');
    } catch (error) {
      await Promise.allSettled([
        ...(createdBundle ? [unlink(output)] : []),
        ...(createdChecksum ? [unlink(checksumPath)] : []),
      ]);
      throw error;
    }
    const exportedCount = Object.values(bundle.collections).reduce(
      (sum, rows) => sum + (rows?.length ?? 0),
      0,
    );
    console.log(`Exported ${exportedCount} content and reference records to ${output}.`);
    console.log(
      `Verified SHA-256 ${digest}; checksum file: ${checksumPath}. Keep the bundle encrypted; it may contain unpublished or client-submitted content.`,
    );
  } finally {
    await client.close();
  }
}

function collectReferences(
  value: unknown,
  media: Set<string>,
  files: Set<string>,
  staff: Set<string>,
) {
  if (!value || typeof value !== 'object') return;
  if (Array.isArray(value))
    return value.forEach((item) => collectReferences(item, media, files, staff));
  for (const [key, child] of Object.entries(value)) {
    if (typeof child === 'string') {
      if (/^(?:coverImageId|portraitId|logoId|imageId)$/.test(key)) media.add(child);
      if (key === 'fileId') files.add(child);
      if (/^(?:authorId|reviewOwnerId|actorId|ownerId|updatedBy)$/.test(key)) staff.add(child);
      if (key === 'readerIds') staff.add(child);
    } else if (key === 'readerIds' && Array.isArray(child)) {
      child.forEach((id) => typeof id === 'string' && staff.add(id));
    } else if (/^(?:live|draft)MediaIds$/.test(key) && Array.isArray(child)) {
      child.forEach((id) => typeof id === 'string' && media.add(id));
    }
    collectReferences(child, media, files, staff);
  }
}

async function readBundle() {
  if (!flag('bundle')) fail('Set --bundle=PATH to a content migration bundle.');
  const text = await readFile(path.resolve(flag('bundle')!), 'utf8');
  const bundle = validateBundle(text);
  return { text, bundle };
}

function validateBundle(text: string) {
  const bundle = EJSON.parse(text) as ContentBundle;
  if (
    bundle.format !== 'longwing-content-migration' ||
    bundle.version !== 1 ||
    bundle.source.database !== 'longwing_local'
  )
    fail('Unsupported or invalid migration bundle.');
  for (const [name, docs] of Object.entries(bundle.collections)) {
    if (!collections.includes(name as CollectionName) || !Array.isArray(docs))
      fail('Bundle contains an invalid collection.');
    for (const doc of docs) validateRecord(name as CollectionName, doc);
  }
  return bundle;
}

function validateRecord(name: CollectionName, doc: Document) {
  if (!doc || typeof doc._id !== 'string')
    fail(`${name} contains a document without a stable string ID.`);
  if (
    [
      'articles',
      'statistics',
      'team',
      'case-studies',
      'reports',
      'partners',
      'testimonials',
    ].includes(name)
  ) {
    if (!['draft', 'in_review', 'published', 'archived', 'trashed'].includes(doc.state))
      fail(`${name}/${doc._id} has an unsupported state.`);
    if (!doc.draft || typeof doc.draft.authorId !== 'string')
      fail(`${name}/${doc._id} has no editorial draft/author.`);
    if (doc.state === 'published' && !doc.live)
      fail(`${name}/${doc._id} is marked published without a live snapshot.`);
    const input = { ...doc.draft };
    delete input.authorId;
    delete input.authorName;
    delete input.revision;
    const parsed = contentSchemas[name as ContentModule].safeParse(input);
    if (!parsed.success)
      fail(
        `${name}/${doc._id} draft validation failed at ${parsed.error.issues.map((issue) => issue.path.join('.')).join(', ')}.`,
      );
    if (doc.state === 'published' && name === 'team' && doc.draft.consentConfirmed !== true)
      fail(`Published team profile ${doc._id} lacks documented person/image permission.`);
    if (
      doc.state === 'published' &&
      name === 'case-studies' &&
      doc.draft.permissionConfirmed !== true
    )
      fail(`Published case study ${doc._id} lacks documented publication permission.`);
    if (
      doc.state === 'published' &&
      name === 'reports' &&
      (doc.draft.rightsConfirmed !== true || doc.draft.redactionConfirmed !== true)
    )
      fail(`Published report ${doc._id} lacks rights or redaction confirmation.`);
    if (
      doc.state === 'published' &&
      name === 'testimonials' &&
      doc.draft.publicationApproved !== true
    )
      fail(`Published testimonial ${doc._id} lacks the client's publication approval.`);
  }
  if (
    name === 'media' &&
    (!['editorial', 'private-report'].includes(doc.scope ?? 'editorial') ||
      doc.permissionConfirmed !== true ||
      typeof doc.source !== 'string' ||
      typeof doc.creator !== 'string' ||
      typeof doc.licenceEvidence !== 'string' ||
      doc.licenceEvidence.trim().length < 10)
  )
    fail(`Media record ${doc._id} lacks an approved scope or complete rights evidence.`);
  if (
    name === 'report-files' &&
    (!['public', 'private'].includes(doc.classification) ||
      typeof doc.sha256 !== 'string' ||
      typeof doc.publicId !== 'string' ||
      typeof doc.source !== 'string' ||
      typeof doc.creator !== 'string' ||
      typeof doc.licenceEvidence !== 'string' ||
      doc.licenceEvidence.trim().length < 10)
  )
    fail(`Report file ${doc._id} lacks a valid classification, digest or rights evidence.`);
}

async function importBundle(apply: boolean) {
  if (
    apply &&
    (flag('target') !== 'production' || configuredPath() !== '/etc/longwing/production.env')
  )
    fail('Apply is restricted to --target=production with /etc/longwing/production.env.');
  if (apply && !stdin.isTTY) fail('Production apply requires an interactive terminal.');
  const { text, bundle } = await readBundle();
  const { client, db } = await openDatabase(
    flag('target') === 'production' ? 'production' : 'local',
  );
  try {
    if (
      bundle.source.cloudinaryCloudName &&
      bundle.source.cloudinaryCloudName !== (process.env.CLOUDINARY_CLOUD_NAME ?? '') &&
      Object.values(bundle.collections)
        .flat()
        .some((doc) => doc && 'provider' in doc && doc.provider === 'cloudinary')
    )
      fail(
        'Cloudinary account differs from the export. Migrate approved source assets into longwing/production before importing these references.',
      );
    if (
      bundle.source.mediaNamespace !== (process.env.MEDIA_NAMESPACE ?? '') &&
      Object.values(bundle.collections)
        .flat()
        .some((doc) => doc && 'publicId' in doc)
    )
      fail(
        'The media namespace differs from production. Copy and verify the referenced Cloudinary assets under longwing/production before importing these records.',
      );
    const idMap = await mapStaff(db, bundle.staffReferences);
    const planned = new Map<CollectionName, MigrationRecord[]>();
    const skipped: Record<string, number> = {};
    for (const [name, sourceDocs] of Object.entries(bundle.collections) as [
      CollectionName,
      Document[],
    ][]) {
      const mapped = sourceDocs.map((doc) => remapStaff(doc, idMap) as MigrationRecord);
      const destination = records(db, name);
      const inserts: MigrationRecord[] = [];
      let exact = 0;
      for (const doc of mapped) {
        if (
          name === 'media' &&
          doc.scope === 'private-report' &&
          (typeof doc.ownerId !== 'string' || !Object.values(idMap).includes(doc.ownerId))
        )
          fail(`Private report media ${doc._id} has no matching active production owner account.`);
        if (
          name === 'report-files' &&
          doc.classification === 'private' &&
          (typeof doc.ownerId !== 'string' || !Object.values(idMap).includes(doc.ownerId))
        )
          fail(`Private report file ${doc._id} has no matching active production owner account.`);
        const current = await destination.findOne({ _id: doc._id });
        if (current) {
          if (
            sha(EJSON.stringify(current, { relaxed: false })) !==
            sha(EJSON.stringify(doc, { relaxed: false }))
          )
            fail(`Conflict in ${name} for ID ${String(doc._id)}. No data was imported.`);
          exact++;
          continue;
        }
        const slug = doc.draft?.slug;
        if (
          typeof slug === 'string' &&
          (await destination.findOne({ 'draft.slug': slug }, { projection: { _id: 1 } }))
        )
          fail(`Slug conflict in ${name} for “${slug}”. No data was imported.`);
        const liveSlug = doc.live?.slug;
        if (
          typeof liveSlug === 'string' &&
          (await destination.findOne({ 'live.slug': liveSlug }, { projection: { _id: 1 } }))
        )
          fail(`Published URL conflict in ${name} for “${liveSlug}”. No data was imported.`);
        if (name === 'reports' && doc.live?.visibility === 'private') {
          const readers = Array.isArray(doc.live.readerIds) ? doc.live.readerIds : [];
          if (
            readers.some(
              (id: unknown) => typeof id !== 'string' || !Object.values(idMap).includes(id),
            )
          )
            fail(
              `Private report ${String(doc._id)} has a reader without a matching production account.`,
            );
        }
        inserts.push(doc);
      }
      planned.set(name, inserts);
      skipped[name] = exact;
    }
    const totals = Object.fromEntries(
      [...planned].map(([name, rows]) => [name, { insert: rows.length, exactSkip: skipped[name] }]),
    );
    console.log(JSON.stringify({ target: db.databaseName, dryRun: !apply, totals }, null, 2));
    if (!apply) return;

    const backupRoot = path.resolve(
      flag('backup-dir') ??
        `/var/backups/longwing-content/${new Date().toISOString().replaceAll(':', '-')}`,
    );
    if (!backupRoot.startsWith('/var/backups/longwing-content/'))
      fail('Production backups must be stored under /var/backups/longwing-content/.');
    await mkdir(backupRoot, { recursive: true, mode: 0o700 });
    await chmod(backupRoot, 0o700);
    const encryptionKey = process.env.CONTENT_MIGRATION_BACKUP_KEY ?? '';
    if (!/^[a-f0-9]{64}$/i.test(encryptionKey))
      fail(
        'Set CONTENT_MIGRATION_BACKUP_KEY to a protected 32-byte hex key before production imports.',
      );
    for (const name of planned.keys()) {
      const backup = await records(db, name).find({}).toArray();
      const file = path.join(backupRoot, `${name}.ejson.enc`);
      await writeFile(
        file,
        encryptBackup(EJSON.stringify(backup, { relaxed: false }), encryptionKey),
        {
          mode: 0o600,
          flag: 'wx',
        },
      );
    }
    const prompt = createInterface({ input: stdin, output: stdout });
    const answer = await prompt.question(
      `\nType IMPORT ${[...planned.values()].reduce((sum, rows) => sum + rows.length, 0)} CONTENT RECORDS INTO longwing_production to insert the planned records: `,
    );
    prompt.close();
    const expected = `IMPORT ${[...planned.values()].reduce((sum, rows) => sum + rows.length, 0)} CONTENT RECORDS INTO longwing_production`;
    if (answer !== expected)
      fail(`Confirmation did not match. No documents were inserted. Backup: ${backupRoot}`);
    const inserted: Manifest['inserted'] = {};
    try {
      for (const [name, rows] of planned) {
        if (!rows.length) continue;
        inserted[name] = [];
        for (const doc of rows) {
          await records(db, name).insertOne(doc);
          inserted[name]!.push({
            _id: doc._id,
            sha256: sha(EJSON.stringify(doc, { relaxed: false })),
          });
        }
      }
    } catch {
      await removeInserted(db, inserted);
      fail(
        'Import failed during insert; newly inserted rows were rolled back. No existing records were changed.',
      );
    }
    const manifest: Manifest = {
      bundleHash: sha(text),
      createdAt: new Date().toISOString(),
      inserted,
    };
    await writeFile(
      path.join(backupRoot, 'migration-manifest.ejson'),
      EJSON.stringify(manifest, { relaxed: false }),
      { mode: 0o600, flag: 'wx' },
    );
    console.log(
      `Import complete. Existing records were untouched. Backup and rollback manifest: ${backupRoot}`,
    );
  } finally {
    await client.close();
  }
}

async function transferMedia() {
  if (flag('target') !== 'production' || configuredPath() !== '/etc/longwing/production.env')
    fail('Media transfer requires --target=production and /etc/longwing/production.env.');
  if (!flag('bundle') || !flag('out') || !stdin.isTTY)
    fail('Media transfer requires --bundle, --out and an interactive terminal.');
  const { text, bundle } = await readBundle();
  const source = readMediaCredentials(flag('source-media-env') ?? 'backend/.env');
  const target = readMediaCredentials('/etc/longwing/production.env');
  if (target.mediaNamespace !== 'longwing/production')
    fail('Production media namespace must be longwing/production.');
  const media = bundle.collections.media ?? [];
  const reportFiles = bundle.collections['report-files'] ?? [];
  const transfers = [
    ...media
      .filter((record) => record.provider === 'cloudinary')
      .map((record) => ({ record, type: 'image' as const })),
    ...reportFiles
      .filter((record) => record.publicId)
      .map((record) => ({ record, type: 'raw' as const })),
  ];
  for (const { record, type } of transfers) {
    if (type === 'image' && record.permissionConfirmed !== true)
      fail(`Asset ${record._id} lacks explicit rights/permission evidence.`);
    if (
      typeof record.publicId !== 'string' ||
      !record.publicId.startsWith(`${source.mediaNamespace}/`)
    )
      fail(`Asset ${record._id} is outside the declared development media namespace.`);
    if (type === 'raw' && (typeof record.sha256 !== 'string' || !record.format))
      fail(`Report file ${record._id} lacks a digest or file format for integrity verification.`);
  }
  if (source.cloudName === target.cloudName && source.mediaNamespace === target.mediaNamespace)
    fail(
      'Source and production media namespaces are identical; refusing to overwrite existing assets.',
    );
  console.log(
    `This will copy ${transfers.length} rights-recorded assets from ${source.cloudName} to ${target.cloudName}; source assets will remain unchanged.`,
  );
  const prompt = createInterface({ input: stdin, output: stdout });
  const answer = await prompt.question(
    `Type COPY ${transfers.length} ASSETS TO longwing/production: `,
  );
  prompt.close();
  if (answer !== `COPY ${transfers.length} ASSETS TO longwing/production`)
    fail('Confirmation did not match. No Cloudinary assets were copied.');
  const copiedAssets: { publicId: string; type: 'image' | 'raw' }[] = [];
  try {
    let copied = 0;
    for (const { record, type } of transfers) {
      const sourceId = String(record.publicId);
      const targetId = sourceId.replace(`${source.mediaNamespace}/`, `${target.mediaNamespace}/`);
      const bytes = await downloadCloudinaryAsset(source, sourceId, type, record.format);
      if (type === 'raw' && createHash('sha256').update(bytes).digest('hex') !== record.sha256)
        fail(`Report file ${record._id} failed SHA-256 verification; stopped before upload.`);
      const uploadedId = await uploadCloudinaryAsset(target, targetId, bytes, type);
      if (uploadedId !== targetId)
        fail(`Cloudinary returned an unexpected target asset ID for ${record._id}.`);
      copiedAssets.push({ publicId: uploadedId, type });
      record.publicId = uploadedId;
      copied++;
      console.log(`Copied ${copied}/${transfers.length} approved assets.`);
    }
    bundle.source.mediaNamespace = target.mediaNamespace;
    bundle.source.cloudinaryCloudName = target.cloudName;
    bundle.source.exportedAt = new Date().toISOString();
    const output = path.resolve(flag('out')!);
    await mkdir(path.dirname(output), { recursive: true, mode: 0o700 });
    await writeFile(output, EJSON.stringify(bundle, { relaxed: false }), {
      mode: 0o600,
      flag: 'wx',
    });
    console.log(
      `Asset transfer finished. Transferred bundle: ${output}; source bundle SHA-256: ${sha(text)}.`,
    );
  } catch {
    let rolledBack = true;
    const cleanupFailures: string[] = [];
    for (const asset of copiedAssets.reverse()) {
      try {
        await destroyCloudinaryAsset(target, asset.publicId, asset.type);
      } catch {
        rolledBack = false;
        cleanupFailures.push(asset.publicId);
      }
    }
    fail(
      rolledBack
        ? 'Media transfer did not complete. Assets copied by this run were removed; source assets remain unchanged.'
        : `Media transfer did not complete; cleanup could not remove these newly created target assets: ${cleanupFailures.join(', ')}. Remove only these objects after verifying they belong to this transfer attempt.`,
    );
  }
}

function readMediaCredentials(envFile: string) {
  const loaded = config({ path: envFile, quiet: true, override: true });
  if (loaded.error) fail(`Cannot read media configuration from ${envFile}.`);
  const credentials = {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME ?? '',
    apiKey: process.env.CLOUDINARY_API_KEY ?? '',
    apiSecret: process.env.CLOUDINARY_API_SECRET ?? '',
    mediaNamespace: process.env.MEDIA_NAMESPACE ?? '',
  };
  if (
    !credentials.cloudName ||
    !credentials.apiKey ||
    !credentials.apiSecret ||
    !credentials.mediaNamespace
  )
    fail(`Cloudinary configuration is incomplete in ${envFile}.`);
  return credentials;
}

async function downloadCloudinaryAsset(
  credentials: ReturnType<typeof readMediaCredentials>,
  publicId: string,
  type: 'image' | 'raw',
  format: unknown,
) {
  const options = {
    cloud_name: credentials.cloudName,
    api_key: credentials.apiKey,
    api_secret: credentials.apiSecret,
    secure: true,
  };
  const url =
    type === 'raw'
      ? cloudinary.utils.private_download_url(publicId, String(format), {
          ...options,
          resource_type: 'raw',
          type: 'authenticated',
          expires_at: Math.floor(Date.now() / 1000) + 60,
          attachment: true,
        })
      : cloudinary.url(publicId, {
          ...options,
          resource_type: 'image',
          type: 'authenticated',
          secure: true,
          sign_url: true,
        });
  const response = await fetch(url, { signal: AbortSignal.timeout(120_000) });
  if (!response.ok)
    fail(`Source Cloudinary asset ${publicId.split('/').at(-1)} could not be downloaded.`);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (!bytes.length || bytes.length > 26 * 1024 * 1024)
    fail('A media asset is empty or exceeds the 26 MB transfer limit.');
  return bytes;
}

async function uploadCloudinaryAsset(
  credentials: ReturnType<typeof readMediaCredentials>,
  publicId: string,
  bytes: Buffer,
  type: 'image' | 'raw',
) {
  const options = {
    cloud_name: credentials.cloudName,
    api_key: credentials.apiKey,
    api_secret: credentials.apiSecret,
    secure: true,
  };
  return await new Promise<string>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        ...options,
        resource_type: type,
        type: 'authenticated',
        public_id: publicId,
        overwrite: false,
      },
      (error, result) =>
        error || !result
          ? reject(new Error('Production Cloudinary upload failed; source asset is unchanged.'))
          : resolve(result.public_id),
    );
    stream.end(bytes);
  });
}

async function destroyCloudinaryAsset(
  credentials: ReturnType<typeof readMediaCredentials>,
  publicId: string,
  type: 'image' | 'raw',
) {
  cloudinary.config({
    cloud_name: credentials.cloudName,
    api_key: credentials.apiKey,
    api_secret: credentials.apiSecret,
    secure: true,
  });
  await cloudinary.uploader.destroy(publicId, {
    resource_type: type,
    type: 'authenticated',
    invalidate: true,
  });
}

async function mapStaff(db: ReturnType<MongoClient['db']>, references: Record<string, string>) {
  const emails = [...new Set(Object.values(references).map((email) => email.toLowerCase()))];
  const users = emails.length
    ? await records(db, 'staff')
        .find(
          { email: { $in: emails }, disabled: { $ne: true } },
          { projection: { _id: 1, email: 1 } },
        )
        .toArray()
    : [];
  const byEmail = new Map(
    users.map((user) => [String(user.email).toLowerCase(), String(user._id)]),
  );
  return Object.fromEntries(
    Object.entries(references).flatMap(([sourceId, email]) => {
      const destinationId = byEmail.get(email.toLowerCase());
      return destinationId ? [[sourceId, destinationId]] : [];
    }),
  );
}

function remapStaff<T>(value: T, idMap: Record<string, string>): T {
  if (Array.isArray(value)) return value.map((item) => remapStaff(item, idMap)) as T;
  if (!value || typeof value !== 'object' || value instanceof Date) return value;
  const result: Record<string, unknown> = {};
  for (const [key, child] of Object.entries(value)) {
    if (
      typeof child === 'string' &&
      /^(?:authorId|reviewOwnerId|actorId|ownerId|updatedBy)$/.test(key)
    )
      result[key] = idMap[child] ?? child;
    else if (key === 'readerIds' && Array.isArray(child))
      result[key] = child.map((id) => (typeof id === 'string' ? (idMap[id] ?? id) : id));
    else result[key] = remapStaff(child, idMap);
  }
  return result as T;
}

async function removeInserted(db: ReturnType<MongoClient['db']>, inserted: Manifest['inserted']) {
  for (const [name, rows] of Object.entries(inserted) as [
    CollectionName,
    NonNullable<Manifest['inserted'][CollectionName]>,
  ][]) {
    for (const row of rows) {
      const current = await records(db, name).findOne({ _id: row._id });
      if (current && sha(EJSON.stringify(current, { relaxed: false })) === row.sha256)
        await records(db, name).deleteOne({ _id: row._id });
    }
  }
}

async function rollback() {
  if (flag('target') !== 'production' || configuredPath() !== '/etc/longwing/production.env')
    fail('Rollback requires --target=production and /etc/longwing/production.env.');
  if (!flag('backup-dir')) fail('Set --backup-dir=PATH to the import backup directory.');
  const root = path.resolve(flag('backup-dir')!);
  if (!root.startsWith('/var/backups/longwing-content/'))
    fail('Rollback is restricted to /var/backups/longwing-content/.');
  const manifest = EJSON.parse(
    await readFile(path.join(root, 'migration-manifest.ejson'), 'utf8'),
  ) as Manifest;
  if (!stdin.isTTY) fail('Rollback requires an interactive terminal.');
  const prompt = createInterface({ input: stdin, output: stdout });
  const count = Object.values(manifest.inserted).flat().length;
  const answer = await prompt.question(
    `Type ROLLBACK ${count} UNCHANGED IMPORTED RECORDS to remove only untouched imported documents: `,
  );
  prompt.close();
  if (answer !== `ROLLBACK ${count} UNCHANGED IMPORTED RECORDS`)
    fail('Confirmation did not match. No data was removed.');
  const { client, db } = await openDatabase('production');
  try {
    await removeInserted(db, manifest.inserted);
    console.log('Rollback finished. Documents edited since import were preserved.');
  } finally {
    await client.close();
  }
}

function sha(value: string) {
  return createHash('sha256').update(value).digest('hex');
}

function encryptBackup(contents: string, key: string) {
  const nonce = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', Buffer.from(key, 'hex'), nonce);
  const ciphertext = Buffer.concat([cipher.update(contents, 'utf8'), cipher.final()]);
  return JSON.stringify({
    cipher: 'aes-256-gcm',
    nonce: nonce.toString('base64'),
    tag: cipher.getAuthTag().toString('base64'),
    ciphertext: ciphertext.toString('base64'),
  });
}
