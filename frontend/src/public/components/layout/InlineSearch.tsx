import { useEffect, useRef, useState } from 'react';
import { MagnifyingGlassIcon } from '@phosphor-icons/react';
import type { SearchResults } from '@longwing/shared';
export function InlineSearch({ mobile = false }: { mobile?: boolean }) {
  const [active, setActive] = useState(false);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<SearchResults>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const container = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (active) input.current?.focus();
    const outside = (event: MouseEvent) => {
      if (!container.current?.contains(event.target as Node)) setActive(false);
    };
    document.addEventListener('click', outside);
    return () => document.removeEventListener('click', outside);
  }, [active]);
  useEffect(() => {
    const controller = new AbortController();
    setResult(undefined);
    setError('');
    setLoading(false);
    if (!active || query.trim().length < 2) return () => controller.abort();
    setLoading(true);
    const timer = setTimeout(() => {
      void fetch(
        `/api/v1/search?${new URLSearchParams({ q: query.trim(), type: 'all', page: String(page) })}`,
        { signal: controller.signal },
      )
        .then(async (response) => {
          if (!response.ok) throw new Error('Search is unavailable. Please try again.');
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
  }, [active, query, page]);
  return (
    <div
      ref={container}
      className={`inline-site-search public-search-${mobile ? 'mobile' : 'desktop'} ${active ? 'is-active' : ''}`}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.stopPropagation();
          setActive(false);
          requestAnimationFrame(() => trigger.current?.focus());
        }
      }}
    >
      {active ? (
        <input
          ref={input}
          className="inline-search-input"
          type="search"
          aria-label="Search Long Wing"
          placeholder="Type to search…"
          maxLength={120}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setPage(1);
          }}
        />
      ) : (
        <button
          ref={trigger}
          className="inline-search-trigger"
          type="button"
          aria-label="Search Long Wing"
          onClick={() => setActive(true)}
        >
          <MagnifyingGlassIcon size={18} aria-hidden="true" />
          <span>{mobile ? 'Search' : 'Search articles, reports and more…'}</span>
        </button>
      )}
      {active && query.trim().length > 0 && (
        <div className="inline-search-results" aria-label="Search results" aria-live="polite">
          {query.trim().length < 2 ? (
            <p>Type at least two characters.</p>
          ) : loading ? (
            <p>Searching…</p>
          ) : error ? (
            <p role="alert">{error}</p>
          ) : result && !result.items.length ? (
            <p>No results found for “{query}”.</p>
          ) : (
            <>
              {result?.items.map((item) => (
                <a key={item.path} href={item.path}>
                  <span className="font-medium">{item.title}</span>
                  <span className="text-xs text-muted">
                    {item.type.replace('-', ' ')} · {item.description}
                  </span>
                </a>
              ))}
              {result && (
                <div className="flex items-center justify-between gap-3 pt-3 text-xs text-muted">
                  <span>{result.total} results</span>
                  <div className="flex gap-3">
                    {page > 1 && (
                      <button onClick={() => setPage(page - 1)} className="min-h-11">
                        Previous
                      </button>
                    )}
                    {page * 12 < result.total && (
                      <button onClick={() => setPage(page + 1)} className="min-h-11">
                        Next
                      </button>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
