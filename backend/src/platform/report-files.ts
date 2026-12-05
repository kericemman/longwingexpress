import {
  PDFDocument,
  PDFDict,
  PDFName,
  PDFString,
  PDFHexString,
  PDFArray,
  PDFRef,
  type PDFObject,
} from 'pdf-lib';
import { v2 as cloudinary } from 'cloudinary';
import { createHash } from 'node:crypto';
import { safeLink } from '@longwing/shared';
import type { Env } from '../config/env.js';
import { WorkflowError } from './workflow.js';
export async function validateReportPDF(bytes: Buffer) {
  if (bytes.length > 25 * 1024 * 1024 || !bytes.subarray(0, 5).equals(Buffer.from('%PDF-')))
    throw new WorkflowError(400, 'Choose a PDF under 25 MB.');
  let document: PDFDocument;
  try {
    document = await PDFDocument.load(bytes, {
      ignoreEncryption: false,
      updateMetadata: false,
      throwOnInvalidObject: true,
    });
  } catch {
    throw new WorkflowError(400, 'Choose a valid, unencrypted PDF.');
  }
  if (document.isEncrypted || document.getPageCount() < 1 || document.getPageCount() > 2000)
    throw new WorkflowError(400, 'Encrypted PDFs or PDFs over 2,000 pages are not supported.');
  const denied = new Set([
    'JS',
    'JavaScript',
    'AA',
    'OpenAction',
    'AcroForm',
    'XFA',
    'EmbeddedFiles',
    'AF',
    'RichMedia',
    'Collection',
    'Launch',
  ]);
  const visited = new Set<PDFObject>();
  function inspect(object: PDFObject | undefined) {
    if (!object) return;
    if (visited.has(object)) return;
    visited.add(object);
    if (object instanceof PDFRef) {
      inspect(document.context.lookup(object));
      return;
    }
    if (object instanceof PDFArray) {
      for (const item of object.asArray()) inspect(item);
      return;
    }

    const dict =
      object instanceof PDFDict
        ? object
        : 'dict' in object && object.dict instanceof PDFDict
          ? object.dict
          : undefined;
    if (!dict) return;
    if (dict.keys().some((key) => denied.has(key.decodeText())))
      throw new WorkflowError(
        400,
        'Export a static PDF without scripts, forms, embedded attachments or automatic actions.',
      );
    const action = dict.lookup(PDFName.of('S'));
    if (
      action instanceof PDFName &&
      ['JavaScript', 'Launch', 'GoToR', 'SubmitForm', 'ImportData'].includes(action.decodeText())
    )
      throw new WorkflowError(400, 'Active PDF actions are not supported.');
    const uri = dict.lookup(PDFName.of('URI'));
    if ((uri instanceof PDFString || uri instanceof PDFHexString) && !safeLink(uri.decodeText()))
      throw new WorkflowError(400, 'The PDF contains an unsupported external link.');
    for (const [, value] of dict.entries()) inspect(value);
  }
  for (const [, object] of document.context.enumerateIndirectObjects()) inspect(object);
  return {
    sha256: createHash('sha256').update(bytes).digest('hex'),
    pages: document.getPageCount(),
  };
}
export function reportFileProvider(env: Env) {
  const config = {
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  };
  return {
    async upload(bytes: Buffer, id: string, format: 'pdf' | 'docx' = 'pdf') {
      if (!config.cloud_name || !config.api_key || !config.api_secret)
        throw new WorkflowError(503, 'Report upload requires the configured Cloudinary account.');
      return await new Promise<string>((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            ...config,
            resource_type: 'raw',
            type: 'authenticated',
            public_id: `${env.MEDIA_NAMESPACE}/reports/${id}.${format}`,
            overwrite: false,
          },
          (error, result) =>
            error || !result
              ? reject(
                  new WorkflowError(
                    502,
                    'Private PDF upload failed. Check the provider configuration.',
                  ),
                )
              : resolve(result.public_id),
        );
        stream.end(bytes);
      });
    },
    async bytes(publicId: string, format: 'pdf' | 'docx' = 'pdf') {
      if (!publicId.startsWith(`${env.MEDIA_NAMESPACE}/reports/`))
        throw new WorkflowError(404, 'Report file not found.');
      const url = cloudinary.utils.private_download_url(publicId, '', {
        ...config,
        resource_type: 'raw',
        type: 'authenticated',
        expires_at: Math.floor(Date.now() / 1000) + 60,
        attachment: true,
      });
      const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
      if (!response.ok) throw new WorkflowError(502, 'Report delivery is unavailable.');
      const bytes = Buffer.from(await response.arrayBuffer());
      if (format === 'docx') {
        await validateReportDOCX(bytes);
        return bytes;
      }
      if (!bytes.subarray(0, 5).equals(Buffer.from('%PDF-')))
        throw new WorkflowError(502, 'Report delivery returned an invalid file.');
      return bytes;
    },
  };
}

export async function validateReportDOCX(bytes: Buffer) {
  if (bytes.length > 25 * 1024 * 1024 || !bytes.subarray(0, 4).equals(Buffer.from('PK\x03\x04')))
    throw new WorkflowError(400, 'Choose a DOCX under 25 MB.');
  const { fromBuffer } = await import('yauzl');
  await new Promise<void>((resolve, reject) => {
    fromBuffer(
      bytes,
      { lazyEntries: true, validateEntrySizes: true, strictFileNames: true },
      (error, archive) => {
        if (error || !archive) {
          reject(new WorkflowError(400, 'Invalid DOCX archive.'));
          return;
        }
        let total = 0,
          count = 0;
        const names = new Set<string>();
        let document = false,
          types = false;
        const fail = () => {
          archive.close();
          reject(
            new WorkflowError(
              400,
              'Use a static DOCX without macros, embedded files, external relationships or oversized content.',
            ),
          );
        };
        archive.on('error', fail);
        archive.on('end', () => {
          if (document && types) resolve();
          else fail();
        });
        archive.on('entry', (entry) => {
          const name = entry.fileName;
          total += entry.uncompressedSize;
          count++;
          if (
            names.has(name) ||
            count > 2000 ||
            total > 64 * 1024 * 1024 ||
            entry.uncompressedSize > 16 * 1024 * 1024 ||
            entry.generalPurposeBitFlag & 1 ||
            /vba|activex|embeddings|\.(exe|dll|bin|js|html?|svg|vbs|ps1|bat|cmd)$/i.test(name) ||
            entry.uncompressedSize > Math.max(1, entry.compressedSize) * 200
          ) {
            fail();
            return;
          }
          names.add(name);
          if (name.endsWith('/')) {
            archive.readEntry();
            return;
          }
          archive.openReadStream(entry, (error, stream) => {
            if (error || !stream) {
              fail();
              return;
            }
            const chunks: Buffer[] = [];
            let length = 0;
            stream.on('error', fail);
            stream.on('data', (chunk) => {
              length += chunk.length;
              if (length > entry.uncompressedSize || length > 16 * 1024 * 1024) {
                stream.destroy();
                fail();
              } else chunks.push(chunk);
            });
            stream.on('end', () => {
              if (/\.(xml|rels)$/i.test(name)) {
                let xml: string;
                try {
                  xml = new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks));
                } catch {
                  fail();
                  return;
                }
                if (
                  /<!DOCTYPE|<!ENTITY|macroEnabled|vbaProject|oleObject|altChunk|encoding\s*=\s*["'](?!UTF-8|utf-8)/i.test(
                    xml,
                  ) ||
                  xml.includes('\x00') ||
                  (/\.rels$/i.test(name) && /TargetMode\s*=\s*["']External|&#/i.test(xml))
                ) {
                  fail();
                  return;
                }
                if (name === 'word/document.xml') document = /<(?:w:)?document[\s>]/.test(xml);
                if (name === '[Content_Types].xml')
                  types = xml.includes(
                    'application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml',
                  );
              }
              archive.readEntry();
            });
          });
        });
        archive.readEntry();
      },
    );
  });
  return { sha256: createHash('sha256').update(bytes).digest('hex') };
}
