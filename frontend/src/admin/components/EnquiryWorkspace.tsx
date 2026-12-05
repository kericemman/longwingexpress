import { useEffect, useState } from 'react';
import {
  enquiryServices,
  enquiryStatuses,
  type RichDocument,
  type EnquiryInput,
} from '@longwing/shared';
import { Heading } from '../../shared/ui/Heading';
import { DeferredRichTextEditor } from '../editor/DeferredRichTextEditor';
type Item = {
  _id: string;
  reference: string;
  status: string;
  input: EnquiryInput;
  createdAt: string;
};
type Detail = Item & {
  version: number;
  assigneeId?: string;
  notes: RichDocument;
  expiresAt: string;
  jobs: { kind: string; status: string; attempts: number; errorCode?: string }[];
};
export function EnquiryWorkspace({ csrf, allowed }: { csrf: string; allowed: boolean }) {
  const [items, setItems] = useState<Item[]>([]),
    [total, setTotal] = useState(0),
    [page, setPage] = useState(1),
    [status, setStatus] = useState(() =>
      typeof window !== 'undefined' &&
      enquiryStatuses.includes(
        new URLSearchParams(window.location.search).get(
          'status',
        ) as (typeof enquiryStatuses)[number],
      )
        ? new URLSearchParams(window.location.search).get('status')!
        : '',
    ),
    [focus, setFocus] = useState(() =>
      typeof window !== 'undefined' &&
      ['open', 'unassigned', 'email'].includes(
        new URLSearchParams(window.location.search).get('focus') ?? '',
      )
        ? new URLSearchParams(window.location.search).get('focus')!
        : '',
    ),
    [service, setService] = useState(''),
    [selected, setSelected] = useState<Detail>(),
    [handlers, setHandlers] = useState<{ id: string; name: string }[]>([]),
    [notice, setNotice] = useState(''),
    [busy, setBusy] = useState(false),
    [listLoading, setListLoading] = useState(true);
  useEffect(() => {
    if (!allowed) return;
    const id = new URLSearchParams(window.location.search).get('id');
    if (id && /^[0-9a-f-]{36}$/i.test(id))
      void api(`/${id}`)
        .then(setSelected)
        .catch((error) => setNotice(error.message));
  }, [allowed]);
  async function api(path: string, data?: unknown) {
    const response = await fetch(`/api/v1/admin/enquiries${path}`, {
      ...(data
        ? {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
            body: JSON.stringify(data),
          }
        : {}),
    });
    const body = await response.json();
    if (!response.ok) throw new Error(body.error?.message ?? 'Unable to load enquiries.');
    return body;
  }
  const load = () => {
    setListLoading(true);
    return api(
      `?page=${page}${status ? `&status=${status}` : ''}${service ? `&service=${service}` : ''}${focus ? `&focus=${focus}` : ''}`,
    )
      .then((data) => {
        setItems(data.items);
        setTotal(data.total);
      })
      .catch((e) => setNotice(e.message))
      .finally(() => setListLoading(false));
  };
  useEffect(() => {
    if (allowed) void load();
  }, [allowed, page, status, service, focus]);
  useEffect(() => {
    if (allowed)
      void api('/handlers')
        .then((data) => setHandlers(data.items))
        .catch((e) => setNotice(e.message));
  }, [allowed]);
  if (!allowed)
    return (
      <p role="alert">
        Enquiry-handler access is required. Content roles do not grant access to customer
        information.
      </p>
    );
  return (
    <>
      <p className="eyebrow">OPERATIONS</p>
      <Heading level={1} className="mt-3">
        Leads & requests
      </Heading>
      <p className="mt-3 text-muted">
        Follow up accepted requests. Acceptance and email delivery are recorded separately.
      </p>
      {notice && (
        <p role="status" className="mt-5 rounded-md border border-line bg-white p-4">
          {notice}
        </p>
      )}
      <div className="mt-7 flex flex-wrap gap-4">
        <label className="field-label">
          Show
          <select
            className="form-control"
            value={focus}
            onChange={(event) => {
              setFocus(event.target.value);
              setStatus('');
              setPage(1);
            }}
          >
            <option value="">All retained requests</option>
            <option value="open">Open requests</option>
            <option value="unassigned">Unassigned requests</option>
            <option value="email">Email attention</option>
          </select>
        </label>
        <label className="field-label">
          Status
          <select
            className="form-control"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setFocus('');
              setPage(1);
            }}
          >
            <option value="">All statuses</option>
            {enquiryStatuses.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className="field-label">
          Service
          <select
            className="form-control"
            value={service}
            onChange={(e) => {
              setService(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All services</option>
            {enquiryServices.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <button className="button-secondary self-end" onClick={() => void load()}>
          Reload
        </button>
      </div>
      <div className="mt-6 grid items-start gap-6 xl:grid-cols-[minmax(250px,0.85fr)_minmax(0,1.6fr)]">
        <section className="rounded-xl border border-line bg-white p-5">
          <p className="text-sm text-muted">{total} enquiries</p>
          {!listLoading && !items.length && (
            <p className="py-8 text-muted">No matching enquiries.</p>
          )}
          {items.map((item) => (
            <button
              key={item._id}
              className={`mt-3 block w-full rounded-md border p-4 text-left ${selected?._id === item._id ? 'border-brand bg-soft' : 'border-line'}`}
              onClick={() =>
                void api(`/${item._id}`)
                  .then(setSelected)
                  .catch((e) => setNotice(e.message))
              }
            >
              <span className="block break-all font-medium">{item.reference}</span>
              <span className="mt-2 block text-sm text-muted">
                {item.input.service} · {item.status.replaceAll('_', ' ')}
              </span>
              <span className="mt-2 block text-xs text-muted">{item.createdAt.slice(0, 10)}</span>
            </button>
          ))}
          <div className="mt-5 flex gap-3">
            <button
              className="button-secondary"
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </button>
            <button
              className="button-secondary"
              disabled={page * 12 >= total}
              onClick={() => setPage(page + 1)}
            >
              Next
            </button>
          </div>
        </section>
        {selected ? (
          <section className="min-w-0 rounded-xl border border-line bg-white p-5 md:p-7">
            <Heading>{selected.reference}</Heading>
            <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
              {[
                ['Contact', selected.input.name],
                ['Organisation', selected.input.organisation],
                ['Email', selected.input.email],
                ['Telephone', selected.input.phone],
                ['Service', selected.input.service],
                ['Accepted', selected.createdAt],
                ['Retention ends', selected.expiresAt],
                ...Object.entries(selected.input.details),
              ].map(([key, value]) => (
                <div key={key}>
                  <dt className="font-medium">{key}</dt>
                  <dd className="mt-1 whitespace-pre-wrap break-words text-muted">
                    {value || '—'}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 whitespace-pre-wrap leading-relaxed">{selected.input.message}</p>
            <div className="mt-6 rounded-md bg-soft p-4">
              <p className="font-medium">Email delivery</p>
              {selected.jobs.map((job) => (
                <p className="mt-2 text-sm" key={job.kind}>
                  {job.kind} · {job.status.replaceAll('_', ' ')} · {job.attempts} attempts
                  {job.errorCode ? ` · ${job.errorCode}` : ''}
                  {['blocked', 'attention'].includes(job.status) && (
                    <button
                      className="button-secondary ml-3"
                      disabled={busy}
                      onClick={() => {
                        setBusy(true);
                        void api(`/${selected._id}/retry`, {
                          version: selected.version,
                          kind: job.kind,
                          confirm: true,
                        })
                          .then(() => api(`/${selected._id}`))
                          .then((data) => {
                            setSelected(data);
                            setNotice('Email queued for a safe retry.');
                          })
                          .catch((e) => setNotice(e.message))
                          .finally(() => setBusy(false));
                      }}
                    >
                      Retry {job.kind} email
                    </button>
                  )}
                </p>
              ))}
            </div>
            <form
              className="mt-6 space-y-5"
              onSubmit={(e) => {
                e.preventDefault();
                if (busy) return;
                setBusy(true);
                setNotice('');
                void api(`/${selected._id}`, {
                  version: selected.version,
                  status: selected.status,
                  ...(selected.assigneeId ? { assigneeId: selected.assigneeId } : {}),
                  notes: selected.notes,
                })
                  .then(() => api(`/${selected._id}`))
                  .then((data) => {
                    setSelected(data);
                    setNotice('Enquiry updated.');
                    return load();
                  })
                  .catch((e) => setNotice(e.message))
                  .finally(() => setBusy(false));
              }}
            >
              <div className="grid gap-5 md:grid-cols-2">
                <label className="field-label">
                  Status
                  <select
                    className="form-control"
                    value={selected.status}
                    onChange={(e) => setSelected({ ...selected, status: e.target.value })}
                  >
                    {enquiryStatuses.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
                <label className="field-label">
                  Assigned handler
                  <select
                    className="form-control"
                    value={selected.assigneeId ?? ''}
                    onChange={(e) =>
                      setSelected({ ...selected, assigneeId: e.target.value || undefined })
                    }
                  >
                    <option value="">Unassigned</option>
                    {handlers.map((h) => (
                      <option value={h.id} key={h.id}>
                        {h.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <DeferredRichTextEditor
                key={selected._id}
                csrf={csrf}
                label="Internal follow-up notes"
                mediaScope="private-enquiry"
                disabled={busy}
                value={selected.notes}
                onChange={(notes) => setSelected({ ...selected, notes })}
              />
              <button className="button-primary" disabled={busy}>
                {busy ? 'Saving…' : 'Save follow-up'}
              </button>
            </form>
          </section>
        ) : (
          <section className="rounded-xl border border-line bg-white p-7">
            <Heading>Keep follow-up accountable</Heading>
            <p className="mt-4 text-muted">
              Select an enquiry to review its requirements, assign a handler and record the next
              step.
            </p>
          </section>
        )}
      </div>
    </>
  );
}
