import { useEffect, useRef, useState } from 'react';
import { XIcon } from '@phosphor-icons/react';
import { Heading } from '../../shared/ui/Heading';
import { moduleNames } from './Dashboard';
export function WorkspaceSearch({
  enquiriesAllowed,
  onClose,
}: {
  enquiriesAllowed: boolean;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  useEffect(() => {
    const element = dialog.current!;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    element.showModal();
    input.current?.focus();
    document.body.style.overflow = 'hidden';
    return () => {
      element.close();
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, []);
  const sections = [
    { path: '/admin/dashboard', label: 'Overview' },
    ...Object.entries(moduleNames).map(([key, label]) => ({ path: `/admin/${key}`, label })),
    ...(enquiriesAllowed ? [{ path: '/admin/enquiries', label: 'Leads & requests' }] : []),
    { path: '/admin/profile', label: 'Profile & editors' },
  ].filter((item) => item.label.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <dialog
      ref={dialog}
      className="site-search-dialog"
      aria-labelledby="workspace-search-title"
      onCancel={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          const bounds = event.currentTarget.getBoundingClientRect();
          if (
            event.clientX < bounds.left ||
            event.clientX > bounds.right ||
            event.clientY < bounds.top ||
            event.clientY > bounds.bottom
          )
            onClose();
        }
      }}
    >
      <div className="flex items-center justify-between gap-4">
        <Heading id="workspace-search-title">Find workspace sections</Heading>
        <button
          type="button"
          className="icon-button"
          aria-label="Close workspace search"
          onClick={onClose}
        >
          <XIcon size={20} />
        </button>
      </div>
      <label className="field-label mt-6">
        Search sections
        <input
          ref={input}
          className="form-control"
          type="search"
          placeholder="Articles, editors, leads…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      <nav aria-label="Workspace search results" className="mt-4">
        {sections.map((item) => (
          <a key={item.path} href={item.path} className="search-modal-result">
            {item.label}
          </a>
        ))}
      </nav>
      {!sections.length && <p className="mt-4 text-muted">No matching workspace sections.</p>}
    </dialog>
  );
}
