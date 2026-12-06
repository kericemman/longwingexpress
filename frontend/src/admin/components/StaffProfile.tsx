import { useEffect, useState, type FormEvent } from 'react';
import { Heading } from '../../shared/ui/Heading';
type Editor = {
  id: string;
  name: string;
  email: string;
  disabled: boolean;
  version: number;
  enquiriesHandle: boolean;
};
export function StaffProfile({
  user,
  csrf,
}: {
  user: { name: string; role: string };
  csrf: string;
}) {
  const [items, setItems] = useState<Editor[]>();
  const [selected, setSelected] = useState<Editor>();
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  async function load() {
    const response = await fetch('/api/v1/admin/editors');
    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message ?? 'Unable to load editors.');
    setItems(data.items);
  }
  useEffect(() => {
    if (user.role === 'admin') void load().catch((error) => setNotice(error.message));
  }, [user.role]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setBusy(true);
    setNotice('');
    try {
      const response = await fetch(`/api/v1/admin/editors${selected ? `/${selected.id}` : ''}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
        body: JSON.stringify({
          name: data.get('name'),
          email: data.get('email'),
          ...(selected
            ? { version: selected.version, disabled: data.get('disabled') === 'on' }
            : { password: data.get('password') }),
          enquiriesHandle: data.get('enquiriesHandle') === 'on',
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message ?? 'Unable to save editor.');
      setSelected(undefined);
      form.reset();
      await load();
      setNotice('Editor saved. Existing sessions are revoked when an account is updated.');
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Unable to save editor.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <p className="eyebrow">STAFF PROFILE</p>
      <Heading level={1} className="mt-3">
        Profile & editors
      </Heading>
      <p className="mt-3 text-muted">
        {user.name} · {user.role}
      </p>
      {notice && (
        <p role="status" className="mt-5">
          {notice}
        </p>
      )}
      {user.role === 'admin' ? (
        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <section>
            <Heading>Editor accounts</Heading>
            {items?.length === 0 && <p className="mt-4 text-muted">No editors yet.</p>}
            <div className="mt-4 space-y-3">
              {items?.map((editor) => (
                <div
                  key={editor.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-line bg-white p-4"
                >
                  <div>
                    <p className="font-medium">{editor.name}</p>
                    <p className="text-sm text-muted break-all">
                      {editor.email} · {editor.disabled ? 'Disabled' : 'Active'} ·{' '}
                      {editor.enquiriesHandle ? 'Enquiry access' : 'No enquiry access'}
                    </p>
                  </div>
                  <button
                    className="button-secondary"
                    disabled={busy}
                    onClick={() => {
                      setSelected(editor);
                      setNotice('');
                    }}
                  >
                    Manage<span className="sr-only"> {editor.name}</span>
                  </button>
                </div>
              ))}
            </div>
          </section>
          <form
            key={selected?.id ?? 'new'}
            onSubmit={submit}
            className="space-y-5 rounded-xl border border-line bg-white p-6 self-start"
          >
            <Heading>{selected ? 'Manage editor' : 'Add editor'}</Heading>
            <label className="field-label">
              Name
              <input
                name="name"
                className="form-control"
                defaultValue={selected?.name}
                minLength={2}
                maxLength={100}
                required
              />
            </label>
            <label className="field-label">
              Email
              <input
                name="email"
                type="email"
                className="form-control"
                defaultValue={selected?.email}
                maxLength={254}
                required
              />
            </label>
            {selected ? (
              <div className="space-y-4">
                <label className="flex items-center gap-3">
                  <input type="checkbox" name="disabled" defaultChecked={selected.disabled} />
                  Disable editor access
                </label>
                <label className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    name="enquiriesHandle"
                    defaultChecked={selected.enquiriesHandle}
                  />
                  <span>Allow access to enquiries and customer contact details</span>
                </label>
              </div>
            ) : (
              <label className="field-label">
                Initial password
                <input
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  className="form-control"
                  minLength={14}
                  maxLength={128}
                  required
                />
                <span className="text-sm font-normal text-muted">
                  At least 14 characters. Share privately with the editor.
                </span>
              </label>
            )}
            {!selected && (
              <label className="flex items-start gap-3">
                <input type="checkbox" name="enquiriesHandle" />
                <span>Allow access to enquiries and customer contact details</span>
              </label>
            )}
            <p className="text-sm text-muted">
              Editors manage editorial content. Each enquiry access grant is assigned explicitly.
              Their submissions require administrator approval before publication.
            </p>
            <div className="flex flex-wrap gap-3">
              <button className="button-primary" disabled={busy}>
                {busy ? 'Saving…' : selected ? 'Save editor' : 'Create editor'}
              </button>
              {selected && (
                <button
                  type="button"
                  className="button-secondary"
                  disabled={busy}
                  onClick={() => setSelected(undefined)}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      ) : (
        <p className="mt-6 text-muted">An administrator manages editor accounts.</p>
      )}
    </>
  );
}
