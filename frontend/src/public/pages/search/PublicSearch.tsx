import { searchModules } from '@longwing/shared';
import type { SitePage } from '../../content/pages';
import { Heading } from '../../../shared/ui/Heading';
export function PublicSearch({ page }: { page: SitePage }) {
  const result = page.search;
  const query = result?.q ?? '';
  function pageLink(number: number) {
    return `/search?${new URLSearchParams({ q: query, type: result?.type ?? 'all', page: String(number) })}`;
  }
  return (
    <div className="mt-7">
      <form
        action="/search"
        method="get"
        role="search"
        className="flex max-w-3xl flex-wrap items-end gap-4"
      >
        <label className="field-label min-w-48 flex-1">
          Search published content
          <input
            className="form-control"
            type="search"
            name="q"
            minLength={2}
            maxLength={120}
            defaultValue={query}
            placeholder="Search by title, topic or name"
            required
          />
        </label>
        <label className="field-label">
          Content type
          <select className="form-control" name="type" defaultValue={result?.type ?? 'all'}>
            <option value="all">All content</option>
            {searchModules.map((type) => (
              <option key={type} value={type}>
                {type === 'team' ? 'Team profiles' : type.replace('-', ' ')}
              </option>
            ))}
          </select>
        </label>
        <button className="button-primary" type="submit">
          Search
        </button>
      </form>
      {page.searchInvalid ? (
        <p role="alert" className="mt-6">
          Check your search: use up to 120 characters and a valid content type.
        </p>
      ) : page.unavailable ? (
        <p role="alert" className="mt-6">
          Search is temporarily unavailable. Please try again.
        </p>
      ) : query.length < 2 ? (
        <p className="mt-6 text-muted">Enter at least two characters to find published content.</p>
      ) : (
        <>
          <p className="mt-6 text-sm text-muted">
            {result?.total ?? 0} results for “{query}”
          </p>
          {!result?.items.length && (
            <p className="mt-4">
              No results on this page. Try another search or choose all content.
            </p>
          )}
          <div className="mt-6 grid gap-x-10 md:grid-cols-2">
            {result?.items.map((item) => (
              <article key={item.path} className="border-t border-line py-6">
                <p className="eyebrow mb-3">{item.type.replace('-', ' ')}</p>
                <Heading level={2}>
                  <a href={item.path} className="hover:text-brand">
                    {item.title}
                  </a>
                </Heading>
                <p className="mt-3 text-muted">{item.description}</p>
                <a href={item.path} className="nav-link mt-4">
                  View details →
                </a>
              </article>
            ))}
          </div>
          <nav aria-label="Search result pages" className="mt-6 flex gap-4">
            {(result?.page ?? 1) > 1 && (
              <a className="button-secondary" href={pageLink(result!.page - 1)}>
                Previous page
              </a>
            )}
            {(result?.page ?? 1) * 12 < (result?.total ?? 0) && (
              <a className="button-secondary" href={pageLink(result!.page + 1)}>
                Next page
              </a>
            )}
          </nav>
        </>
      )}
    </div>
  );
}
