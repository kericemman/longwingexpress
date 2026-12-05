import { useEffect, useState } from 'react';
import { mediaIds, type RichDocument } from '@longwing/shared';
type Evidence = {
  id: string;
  alt: string;
  source: string;
  creator: string;
  licenceEvidence: string;
};
export function MediaEvidence({
  document,
  additionalIds = [],
}: {
  document?: RichDocument;
  additionalIds?: string[];
}) {
  const ids = [...new Set([...(document ? mediaIds(document) : []), ...additionalIds])];
  const identity = ids.join(',');
  const [rows, setRows] = useState<Evidence[]>([]);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    setRows([]);
    setError('');
    if (identity)
      void Promise.all(
        identity.split(',').map(async (id) => {
          const res = await fetch(`/api/v1/admin/media/${id}`);
          if (!res.ok)
            throw new Error('An image rights record is unavailable. Resolve it before approval.');
          return (await res.json()) as Evidence;
        }),
      )
        .then((rows) => active && setRows(rows))
        .catch((error) => active && setError(error.message));
    return () => {
      active = false;
    };
  }, [identity]);
  if (!ids.length) return null;
  return (
    <details className="rounded-md border border-line p-4">
      <summary className="nav-link">Image rights records ({ids.length})</summary>
      <p className="mt-2 text-sm text-muted">
        Review these source and permission records before approving publication.
      </p>
      {error && (
        <p role="alert" className="mt-3 text-red-800">
          {error}
        </p>
      )}
      {rows.map((row) => (
        <dl key={row.id} className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
          <dt className="font-medium">{row.alt}</dt>
          <dd>Creator: {row.creator}</dd>
          <dd className="break-words">Source: {row.source}</dd>
          <dd className="whitespace-pre-wrap break-words">
            Permission evidence: {row.licenceEvidence}
          </dd>
        </dl>
      ))}
    </details>
  );
}
