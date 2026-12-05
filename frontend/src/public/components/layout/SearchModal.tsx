import { createPortal } from 'react-dom';
import { useEffect, useRef, useState } from 'react';
import { XIcon, MagnifyingGlassIcon } from '@phosphor-icons/react';
import { searchModules, type SearchResults } from '@longwing/shared';
import { Heading } from '../../../shared/ui/Heading';
export function SearchModal({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [type, setType] = useState('all');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<SearchResults>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    const element = dialog.current!;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    input.current?.focus();
    document.body.style.overflow = 'hidden';
    const keyboard = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
      if (event.key === 'Tab') {
        const targets = [
          ...element.querySelectorAll<HTMLElement>(
            'button:not([disabled]), input, select, a[href]',
          ),
        ];
        const first = targets[0],
          last = targets.at(-1);
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener('keydown', keyboard);
    return () => {
      document.removeEventListener('keydown', keyboard);
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    setResult(undefined);
    setError('');
    setLoading(false);
    if (query.trim().length < 2) return () => controller.abort();
    setLoading(true);
    const timer = setTimeout(() => {
      void fetch(
        `/api/v1/search?${new URLSearchParams({ q: query.trim(), type, page: String(page) })}`,
        { signal: controller.signal },
      )
        .then(async (response) => {
          if (!response.ok) throw new Error('Search is temporarily unavailable. Please try again.');
          return response.json();
        })
        .then((data) => {
          if (!controller.signal.aborted) setResult(data);
        })
        .catch((error) => {
          if (!controller.signal.aborted) setError(error.message);
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, type, page]);
  return createPortal(
    <div
      className="public-search-overlay"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialog}
        className="site-search-dialog"
        aria-labelledby="site-search-title"
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-center justify-between gap-4">
          <Heading level={2} id="site-search-title">
            Search Long Wing
          </Heading>
          <button type="button" className="icon-button" aria-label="Close search" onClick={onClose}>
            <XIcon size={20} />
          </button>
        </div>
        <form role="search" onSubmit={(event) => event.preventDefault()} className="mt-6 space-y-4">
          <label className="field-label">
            Search published content
            <div className="relative">
              <MagnifyingGlassIcon
                size={20}
                className="absolute left-3 top-3 text-muted"
                aria-hidden="true"
              />
              <input
                ref={input}
                type="search"
                className="form-control pl-10"
                placeholder="Articles, reports, case studies, team…"
                maxLength={120}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setPage(1);
                }}
              />
            </div>
          </label>
          <label className="field-label">
            Content type
            <select
              className="form-control"
              value={type}
              onChange={(event) => {
                setType(event.target.value);
                setPage(1);
              }}
            >
              <option value="all">All content</option>
              {searchModules.map((module) => (
                <option key={module} value={module}>
                  {module.replace('-', ' ')}
                </option>
              ))}
            </select>
          </label>
        </form>
        <div className="mt-5" aria-live="polite">
          {loading ? null : error ? (
            <p role="alert">{error}</p>
          ) : query.trim().length < 2 ? (
            <p className="text-sm text-muted">Enter at least two characters.</p>
          ) : (
            <>
              <p className="text-sm text-muted">{result?.total ?? 0} results</p>
              {result?.items.map((item) => (
                <a className="search-modal-result" href={item.path} key={item.path}>
                  <span className="eyebrow">{item.type.replace('-', ' ')}</span>
                  <span className="font-medium">{item.title}</span>
                  <span className="text-sm text-muted">{item.description}</span>
                </a>
              ))}
              {result && !result.items.length && (
                <p className="mt-4 text-muted">No matching content. Try another search.</p>
              )}
              <div className="mt-4 flex gap-3">
                {page > 1 && (
                  <button className="button-secondary" onClick={() => setPage(page - 1)}>
                    Previous
                  </button>
                )}
                {page * 12 < (result?.total ?? 0) && (
                  <button className="button-secondary" onClick={() => setPage(page + 1)}>
                    Next
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
