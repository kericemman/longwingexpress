import { useState } from 'react';
import {
  MagnifyingGlassIcon,
  ArrowClockwiseIcon,
  ArrowUpRightIcon,
  TrashIcon,
} from '@phosphor-icons/react';
import type { ArticleInput } from '@longwing/shared';
export type ArticleListRow = {
  _id: string;
  version: number;
  state: string;
  updatedAt?: string;
  purgeAt?: string;
  live?: unknown;
  draft: ArticleInput & { authorName: string; revision: number };
};
export function ArticleLibrary({
  rows,
  total,
  page,
  state,
  query,
  counts,
  loading,
  busy,
  reviewer,
  onSearch,
  onState,
  onOpen,
  onPage,
  onReload,
  onTrash,
}: {
  rows: ArticleListRow[];
  total: number;
  page: number;
  state: string;
  query: string;
  counts: Record<string, number>;
  loading: boolean;
  busy: boolean;
  reviewer: boolean;
  onSearch: (query: string) => void;
  onState: (state: string) => void;
  onOpen: (id: string) => void;
  onPage: (page: number) => void;
  onReload: () => void;
  onTrash: (row: ArticleListRow) => void;
}) {
  const [text, setText] = useState(query);
  return (
    <section className="article-library" aria-label="Articles list">
      <div className="article-library-toolbar">
        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            onSearch(text.trim());
          }}
          className="article-library-search"
        >
          <MagnifyingGlassIcon size={18} aria-hidden="true" />
          <input
            aria-label="Search articles by title"
            placeholder="Find an article by title…"
            value={text}
            maxLength={120}
            onChange={(event) => setText(event.target.value)}
          />
          <button type="submit" disabled={busy}>
            Search
          </button>
        </form>
        <button className="button-secondary" onClick={onReload} disabled={busy || loading}>
          <ArrowClockwiseIcon size={16} />
          Refresh
        </button>
      </div>
      <div className="article-status-tabs" aria-label="Filter articles by status">
        {[
          ['all', 'All articles'],
          ['draft', 'Drafts'],
          ['in_review', 'In review'],
          ['published', 'Published'],
          ['archived', 'Archived'],
          ['trashed', 'Archive'],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-pressed={state === key}
            disabled={busy}
            onClick={() => onState(key!)}
          >
            {label}
            <span>{counts[key!] ?? 0}</span>
          </button>
        ))}
      </div>
      <p className="px-5 py-4 text-xs text-muted">
        {total} matching {total === 1 ? 'article' : 'articles'}
        {query ? ` for “${query}”` : ''} ·{' '}
        {reviewer
          ? 'Open a submission to review its content and evidence.'
          : 'Editing a live article creates a draft; its approved version stays public.'}
      </p>
      {state === 'trashed' && (
        <p className="article-trash-notice">
          Archived articles can be restored for 30 days or permanently deleted by an administrator.
        </p>
      )}
      {loading ? null : !rows.length ? (
        <div className="article-empty">
          <p className="font-medium">
            {query || state !== 'all' ? 'No matching articles' : 'Your article library starts here'}
          </p>
          <p className="mt-3 text-sm text-muted">
            {query || state !== 'all'
              ? 'Try another title or choose All articles.'
              : reviewer
                ? 'Submitted articles will appear here for independent review.'
                : 'Create a draft, write your article, and submit it for independent approval.'}
          </p>
        </div>
      ) : (
        <div className="overview-table-scroll">
          <table className="overview-table article-library-table">
            <thead>
              <tr>
                <th>Article</th>
                <th>Status</th>
                <th>Author</th>
                <th>Updated</th>
                <th>
                  <span className="sr-only">Action</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row._id}>
                  <td>
                    <button
                      className="article-title-button"
                      onClick={() => onOpen(row._id)}
                      disabled={busy}
                    >
                      {row.draft.title}
                    </button>
                    <p className="article-excerpt">{row.draft.summary}</p>
                    <p className="mt-2 text-xs text-muted">/articles/{row.draft.slug}</p>
                    {row.state === 'trashed' && row.purgeAt && (
                      <p className="mt-2 text-xs text-red-800">
                        Scheduled for deletion on{' '}
                        {new Intl.DateTimeFormat('en-KE', {
                          dateStyle: 'medium',
                          timeZone: 'Africa/Nairobi',
                        }).format(new Date(row.purgeAt))}
                      </p>
                    )}
                  </td>
                  <td>
                    <span
                      className={`overview-status ${row.state === 'in_review' ? 'overview-status-new' : ''}`}
                    >
                      {row.state.replaceAll('_', ' ')}
                    </span>
                    {!!row.live && <p className="mt-2 text-xs text-brand">Approved version live</p>}
                  </td>
                  <td>
                    <p className="text-sm">{row.draft.authorName}</p>
                    <p className="mt-2 text-xs text-muted">Revision {row.draft.revision}</p>
                  </td>
                  <td className="text-xs text-muted">
                    {row.updatedAt
                      ? new Intl.DateTimeFormat('en-KE', {
                          dateStyle: 'medium',
                          timeZone: 'Africa/Nairobi',
                        }).format(new Date(row.updatedAt))
                      : '—'}
                  </td>
                  <td>
                    <div className="article-row-actions">
                      <button
                        className="article-open"
                        onClick={() => onOpen(row._id)}
                        disabled={busy}
                      >
                        {reviewer ? 'Review' : 'Open'}
                        <ArrowUpRightIcon size={16} aria-hidden="true" />
                        <span className="sr-only"> {row.draft.title}</span>
                      </button>
                      {row.state !== 'trashed' && (
                        <button
                          className="article-delete"
                          onClick={() => onTrash(row)}
                          disabled={busy}
                          aria-label={`Delete ${row.draft.title}`}
                        >
                          <TrashIcon size={16} aria-hidden="true" />
                          Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="article-pagination">
        <p className="text-xs text-muted">
          Page {page} of {Math.max(1, Math.ceil(total / 12))}
        </p>
        <div className="flex gap-3">
          <button
            className="button-secondary"
            disabled={busy || loading || page === 1}
            onClick={() => onPage(page - 1)}
          >
            Previous
          </button>
          <button
            className="button-secondary"
            disabled={busy || loading || page * 12 >= total}
            onClick={() => onPage(page + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </section>
  );
}
