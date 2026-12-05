import { useEffect, useRef, useState } from 'react';
import {
  CheckCircleIcon,
  ImageIcon,
  SpinnerGapIcon,
  UploadSimpleIcon,
  WarningCircleIcon,
} from '@phosphor-icons/react';
import type {
  ContentInput,
  ArticleInput,
  ReportInput,
  TeamInput,
  PartnerInput,
  PublicReport,
} from '@longwing/shared';
import { RichContent } from '../../shared/ui/RichContent';
type Props = { input: ContentInput; disabled: boolean; onChange: (input: ContentInput) => void };
export function ArticleCoverControl({ input, disabled, onChange, csrf }: Props & { csrf: string }) {
  const article = input as ArticleInput;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File>();
  const [source, setSource] = useState('');
  const [creator, setCreator] = useState('');
  const [permissionEvidence, setPermissionEvidence] = useState('');
  const [working, setWorking] = useState(false);
  const [notice, setNotice] = useState<{ kind: 'info' | 'success' | 'error'; message: string }>();

  function showError(message: string) {
    setNotice({ kind: 'error', message });
  }

  async function upload() {
    if (!file) return showError('Choose a cover image before uploading.');
    if (file.size > 10 * 1024 * 1024) return showError('The cover image must be 10 MB or smaller.');
    if (!['image/png', 'image/jpeg', 'image/webp', 'image/avif'].includes(file.type))
      return showError('Use a PNG, JPEG, WebP or AVIF image.');
    if (source.trim().length < 5) return showError('Enter the image source.');
    if (creator.trim().length < 2) return showError('Enter the photographer or image owner.');
    if (permissionEvidence.trim().length < 10)
      return showError('Add the licence or publication permission reference.');
    const data = new FormData();
    data.set('file', file);
    data.set('scope', 'editorial');
    data.set('alt', `${article.title || 'Article'} cover image`);
    data.set('source', source.trim());
    data.set('creator', creator.trim());
    data.set('licenceEvidence', permissionEvidence.trim());
    data.set('permissionConfirmed', 'true');
    setWorking(true);
    setNotice({ kind: 'info', message: 'Uploading and optimising the cover image…' });
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 60_000);
    try {
      const response = await fetch('/api/v1/admin/media/upload', {
        method: 'POST',
        headers: { 'X-CSRF-Token': csrf },
        body: data,
        credentials: 'same-origin',
        signal: controller.signal,
      });
      const raw = await response.text();
      let result: {
        id?: string;
        error?: { message?: string; requestId?: string; fields?: Array<{ message?: string }> };
      } = {};
      try {
        result = raw ? JSON.parse(raw) : {};
      } catch {
        throw new Error('The upload service returned an unreadable response. Please try again.');
      }
      if (!response.ok) {
        const details = (result.error?.fields ?? [])
          .map((field: { message?: string }) => field.message)
          .filter(Boolean)
          .join(' ');
        const requestReference = result.error?.requestId
          ? ` Reference: ${result.error.requestId}.`
          : '';
        throw new Error(
          `${details || result.error?.message || 'Cover image upload failed.'}${requestReference}`,
        );
      }
      if (!result.id)
        throw new Error(
          'The image was received but no media reference was returned. Please try again.',
        );
      onChange({ ...article, coverImageId: result.id });
      setFile(undefined);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setNotice({
        kind: 'success',
        message: 'Cover image uploaded and attached. Publish changes to save it with this article.',
      });
    } catch (error) {
      const message =
        error instanceof DOMException && error.name === 'AbortError'
          ? 'The upload took too long. Check your connection and try again.'
          : error instanceof Error
            ? error.message
            : 'Cover image upload failed. Please try again.';
      showError(message);
    } finally {
      window.clearTimeout(timeout);
      setWorking(false);
    }
  }

  return (
    <section className="admin-detail-card space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="font-semibold">Article cover image</p>
          <p className="mt-1 text-xs text-muted">Recommended landscape ratio: 16:10.</p>
        </div>
        {article.coverImageId && (
          <button
            type="button"
            className="nav-link"
            disabled={disabled || working}
            onClick={() => {
              const next = { ...article };
              delete next.coverImageId;
              onChange(next);
            }}
          >
            Remove
          </button>
        )}
      </div>
      {article.coverImageId && (
        <img
          className="article-cover-preview"
          src={`/api/v1/media/${article.coverImageId}`}
          alt="Selected article cover"
        />
      )}
      <label className={`article-cover-picker${disabled || working ? ' is-disabled' : ''}`}>
        <input
          ref={fileInputRef}
          className="sr-only"
          type="file"
          accept="image/png,image/jpeg,image/webp,image/avif"
          disabled={disabled || working}
          onChange={(event) => {
            const selected = event.target.files?.[0];
            setFile(selected);
            setNotice(
              selected
                ? { kind: 'info', message: `${selected.name} is ready to upload.` }
                : undefined,
            );
          }}
        />
        <ImageIcon size={22} aria-hidden="true" />
        <span>
          <strong>{file ? 'Change cover image' : 'Choose cover image'}</strong>
          <small>{file?.name ?? 'PNG, JPEG, WebP or AVIF · maximum 10 MB'}</small>
        </span>
      </label>
      <label className="field-label">
        Image source
        <input
          className="form-control"
          value={source}
          placeholder="Company asset or source URL"
          disabled={disabled || working}
          onChange={(event) => setSource(event.target.value)}
        />
      </label>
      <label className="field-label">
        Photographer / image owner
        <input
          className="form-control"
          value={creator}
          placeholder="Photographer, company or stock provider"
          disabled={disabled || working}
          onChange={(event) => setCreator(event.target.value)}
        />
      </label>
      <label className="field-label">
        Licence / permission reference
        <input
          className="form-control"
          value={permissionEvidence}
          placeholder="Licence URL, approval email or company asset record"
          disabled={disabled || working}
          onChange={(event) => setPermissionEvidence(event.target.value)}
        />
      </label>
      <button
        type="button"
        className="button-primary w-full"
        disabled={disabled || working || !file}
        onClick={() => void upload()}
      >
        {working ? (
          <SpinnerGapIcon className="animate-spin" size={18} aria-hidden="true" />
        ) : (
          <UploadSimpleIcon size={18} aria-hidden="true" />
        )}
        {working ? 'Uploading cover…' : 'Upload cover image'}
      </button>
      {notice && (
        <div
          className={`upload-notice upload-notice--${notice.kind}`}
          role={notice.kind === 'error' ? 'alert' : 'status'}
          aria-live={notice.kind === 'error' ? 'assertive' : 'polite'}
        >
          {notice.kind === 'success' ? (
            <CheckCircleIcon size={19} weight="fill" aria-hidden="true" />
          ) : notice.kind === 'error' ? (
            <WarningCircleIcon size={19} weight="fill" aria-hidden="true" />
          ) : working ? (
            <SpinnerGapIcon className="animate-spin" size={19} aria-hidden="true" />
          ) : (
            <ImageIcon size={19} aria-hidden="true" />
          )}
          <span>{notice.message}</span>
        </div>
      )}
    </section>
  );
}
export function PortraitControl({ input, disabled, onChange, csrf }: Props & { csrf: string }) {
  const team = input as TeamInput;
  const [file, setFile] = useState<File>();
  const [source, setSource] = useState('');
  const [creator, setCreator] = useState('');
  const [permissionEvidence, setPermissionEvidence] = useState('');
  const [working, setWorking] = useState(false);
  const [notice, setNotice] = useState('');
  async function upload() {
    if (!file) return setNotice('Choose a portrait image.');
    if (source.trim().length < 5) return setNotice('Enter the portrait source.');
    if (creator.trim().length < 2) return setNotice('Enter the photographer or image owner.');
    if (permissionEvidence.trim().length < 10)
      return setNotice('Add a specific portrait and profile permission reference.');
    const data = new FormData();
    data.set('file', file);
    data.set('scope', 'editorial');
    data.set('alt', `${team.name || 'Team member'} portrait`);
    data.set('source', source.trim());
    data.set('creator', creator.trim());
    data.set('licenceEvidence', permissionEvidence.trim());
    data.set('permissionConfirmed', 'true');
    setWorking(true);
    setNotice('');
    try {
      const response = await fetch('/api/v1/admin/media/upload', {
        method: 'POST',
        headers: { 'X-CSRF-Token': csrf },
        body: data,
      });
      const result = await response.json();
      if (!response.ok) {
        const details = (result.error?.fields ?? [])
          .map((field: { message?: string }) => field.message)
          .filter(Boolean)
          .join(' ');
        throw new Error(details || result.error?.message || 'Portrait upload failed.');
      }
      onChange({
        ...team,
        portraitId: result.id,
        consentConfirmed: true,
        consentEvidence: permissionEvidence.trim(),
      });
      setFile(undefined);
      setNotice('Portrait uploaded and attached to this team member.');
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Portrait upload failed.');
    } finally {
      setWorking(false);
    }
  }
  return (
    <section className="admin-detail-card space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="font-semibold">Team member image</p>
        {team.portraitId && (
          <button
            type="button"
            className="nav-link"
            disabled={disabled || working}
            onClick={() => {
              const next = { ...team };
              delete next.portraitId;
              onChange(next);
            }}
          >
            Remove image
          </button>
        )}
      </div>
      {team.portraitId && (
        <img
          className="team-portrait-preview"
          src={`/api/v1/media/${team.portraitId}`}
          alt="Selected team member portrait"
        />
      )}
      <label className="field-label">
        Portrait image
        <input
          className="form-control"
          type="file"
          accept="image/png,image/jpeg,image/webp,image/avif"
          disabled={disabled || working}
          onChange={(event) => {
            const selected = event.target.files?.[0];
            setFile(selected);
            setNotice(selected ? `${selected.name} is ready to upload.` : '');
          }}
        />
      </label>
      <label className="field-label">
        Image source
        <input
          className="form-control"
          value={source}
          placeholder="Company-supplied portrait or source reference"
          disabled={disabled || working}
          onChange={(event) => setSource(event.target.value)}
        />
      </label>
      <label className="field-label">
        Photographer / image owner
        <input
          className="form-control"
          value={creator}
          placeholder="Photographer, studio or company"
          disabled={disabled || working}
          onChange={(event) => setCreator(event.target.value)}
        />
      </label>
      <label className="field-label">
        Portrait and profile permission reference
        <input
          className="form-control"
          value={permissionEvidence}
          placeholder="Consent email/date or approved company asset record"
          disabled={disabled || working}
          onChange={(event) => setPermissionEvidence(event.target.value)}
        />
      </label>
      <button
        type="button"
        className="button-secondary w-full"
        disabled={disabled || working || !file}
        onClick={() => void upload()}
      >
        {working ? 'Uploading…' : 'Upload portrait'}
      </button>
      {notice && <p className="text-sm text-muted">{notice}</p>}
    </section>
  );
}
export function PartnerLogoControl({ input, disabled, onChange, csrf }: Props & { csrf: string }) {
  const partner = input as PartnerInput;
  const [notice, setNotice] = useState('');
  const [working, setWorking] = useState(false);
  const [file, setFile] = useState<File>();
  async function upload() {
    const root = document.querySelector('[data-partner-logo-upload]');
    const read = (name: string) =>
      (root?.querySelector(`[name="partner-${name}"]`) as HTMLInputElement)?.value.trim() ?? '';
    if (!file) return setNotice('Choose a logo image.');
    const source = read('source');
    const creator = read('creator');
    const licenceEvidence = read('licenceEvidence');
    if (source.length < 5) return setNotice('Enter the logo source or official website reference.');
    if (creator.length < 2) return setNotice('Enter the organisation or logo owner.');
    if (licenceEvidence.length < 10)
      return setNotice(
        'Add a specific permission or licence reference of at least 10 characters; “yes” is not enough evidence.',
      );
    const data = new FormData();
    data.set('file', file);
    data.set('scope', 'editorial');
    data.set('alt', `${partner.name || 'Partner'} logo`);
    data.set('source', source);
    data.set('creator', creator);
    data.set('licenceEvidence', licenceEvidence);
    data.set('permissionConfirmed', 'true');
    setWorking(true);
    setNotice('');
    try {
      const response = await fetch('/api/v1/admin/media/upload', {
        method: 'POST',
        headers: { 'X-CSRF-Token': csrf },
        body: data,
      });
      const result = await response.json();
      if (!response.ok) {
        const details = (result.error?.fields ?? [])
          .map((field: { message?: string }) => field.message)
          .filter(Boolean)
          .join(' ');
        throw new Error(details || result.error?.message || 'Logo upload failed.');
      }
      onChange({ ...partner, logoId: result.id });
      setFile(undefined);
      setNotice('Logo uploaded and attached to this draft.');
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Logo upload failed.');
    } finally {
      setWorking(false);
    }
  }
  return (
    <section className="admin-detail-card space-y-4" data-partner-logo-upload>
      <p className="font-semibold">Partner logo</p>
      {partner.logoId && (
        <img
          className="partner-logo-preview"
          src={`/api/v1/media/${partner.logoId}`}
          alt="Selected partner logo preview"
        />
      )}
      <label className="field-label">
        Logo file
        <input
          className="form-control"
          name="partnerLogo"
          type="file"
          accept="image/png,image/jpeg,image/webp,image/avif"
          disabled={disabled || working}
          onChange={(event) => {
            const selected = event.target.files?.[0];
            setFile(selected);
            setNotice(selected ? `${selected.name} is ready to upload.` : '');
          }}
        />
      </label>
      {[
        ['source', 'Source reference', 'Official website URL or supplied asset reference'],
        ['creator', 'Logo owner / creator', 'Organisation or registered logo owner'],
        [
          'licenceEvidence',
          'Logo-use permission evidence',
          'Permission email/date, licence URL, or company-owned asset record',
        ],
      ].map(([key, label, placeholder]) => (
        <label className="field-label" key={key}>
          {label}
          <input
            className="form-control"
            name={`partner-${key}`}
            placeholder={placeholder}
            required
            disabled={disabled || working}
          />
        </label>
      ))}
      <button
        type="button"
        className="button-secondary w-full"
        disabled={disabled || working || !file}
        onClick={() => void upload()}
      >
        {working ? 'Uploading…' : 'Upload logo'}
      </button>
      {notice && <p className="text-sm text-muted">{notice}</p>}
    </section>
  );
}
export function ReportControls({ input, disabled, onChange, csrf }: Props & { csrf: string }) {
  const report = input as ReportInput;
  const [files, setFiles] = useState<{ id: string; classification: string; source: string }[]>([]);
  const [staff, setStaff] = useState<{ id: string; name: string; role: string }[]>([]);
  const [notice, setNotice] = useState('');
  const [working, setWorking] = useState(false);
  const load = () =>
    fetch('/api/v1/admin/report-files')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => setFiles(d.items))
      .catch(() => setNotice('Unable to load report files.'));
  useEffect(() => {
    void load();
    fetch('/api/v1/admin/staff-directory')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => setStaff(d.items))
      .catch(() => setNotice('Unable to load the reader directory.'));
  }, []);
  async function upload(data: FormData) {
    setWorking(true);
    setNotice('');
    try {
      data.set('classification', report.visibility);
      const response = await fetch('/api/v1/admin/report-files/upload', {
        method: 'POST',
        headers: { 'X-CSRF-Token': csrf },
        body: data,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message ?? 'Unable to upload document.');
      const next = { ...report, fileId: result.id };
      delete next.externalUrl;
      onChange(next);
      await load();
      setNotice('Document stored privately. Access follows the approved report.');
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Upload failed.');
    } finally {
      setWorking(false);
    }
  }
  // This fieldset is inside the draft form; upload uses its own controls without nested forms.
  return (
    <fieldset className="report-access-panel space-y-5" disabled={disabled || working}>
      <legend>Report and file access</legend>
      {report.visibility === 'public' && (
        <label className="field-label">
          External report link (instead of a file)
          <input
            className="form-control"
            type="url"
            placeholder="https://example.com/report.pdf"
            value={report.externalUrl ?? ''}
            onChange={(event) => {
              const next = { ...report };
              delete next.externalUrl;
              if (event.target.value) {
                delete next.fileId;
                next.externalUrl = event.target.value;
              }
              onChange(next);
            }}
          />
          <span className="text-xs font-normal text-muted">
            Permanent public HTTPS URL. External hosting controls its availability and access;
            private reports must use uploads.
          </span>
        </label>
      )}
      {report.fileId && <ReportFileEvidence id={report.fileId} />}
      <label className="field-label">
        PDF / DOCX attachment
        <select
          className="form-control"
          value={report.fileId ?? ''}
          onChange={(e) => {
            const rest = { ...report };
            delete rest.fileId;
            if (e.target.value) delete rest.externalUrl;
            onChange(e.target.value ? { ...rest, fileId: e.target.value } : rest);
          }}
        >
          <option value="">Choose a PDF or DOCX</option>
          {files
            .filter((f) => f.classification === report.visibility || f.id === report.fileId)
            .map((f) => (
              <option value={f.id} key={f.id}>
                {f.classification} · {f.source}
              </option>
            ))}
        </select>
      </label>
      <section className="report-upload-panel" data-report-upload>
        <div>
          <p className="font-semibold">Upload a report file</p>
          <p className="mt-1 text-xs text-muted">Rights-cleared PDF or DOCX, up to 25 MB.</p>
        </div>
        <div className="mt-4 space-y-4">
          <label className="field-label">
            PDF or DOCX (25 MB maximum)
            <input
              className="form-control"
              name="reportPDF"
              type="file"
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            />
          </label>
          {['source', 'creator', 'licenceEvidence'].map((key) => (
            <label className="field-label" key={key}>
              {key === 'licenceEvidence'
                ? 'Distribution rights evidence'
                : key === 'creator'
                  ? 'Creator / company'
                  : 'Source reference'}
              <input className="form-control" name={`report-${key}`} />
            </label>
          ))}
          <button
            type="button"
            className="button-primary w-full"
            onClick={(e) => {
              const container = e.currentTarget.closest('[data-report-upload]')!;
              const data = new FormData();
              const file = (container.querySelector('[name="reportPDF"]') as HTMLInputElement)
                .files?.[0];
              if (!file) {
                setNotice('Choose a PDF or DOCX.');
                return;
              }
              data.set('file', file);
              for (const key of ['source', 'creator', 'licenceEvidence'])
                data.set(
                  key,
                  (container.querySelector(`[name="report-${key}"]`) as HTMLInputElement).value,
                );
              void upload(data);
            }}
          >
            {working ? 'Uploading…' : 'Upload document'}
          </button>
        </div>
      </section>
      {report.visibility === 'private' && (
        <div>
          <p className="font-medium">Approved readers</p>
          <p className="mt-2 text-sm text-muted">
            The author retains access. These staff can read the approved snapshot; they cannot edit
            its draft.
          </p>
          <div className="report-reader-grid mt-3">
            {staff.map((person) => (
              <label key={person.id} className="admin-check-row">
                <input
                  type="checkbox"
                  checked={report.readerIds.includes(person.id)}
                  onChange={(e) =>
                    onChange({
                      ...report,
                      readerIds: e.target.checked
                        ? [...report.readerIds, person.id]
                        : report.readerIds.filter((id) => id !== person.id),
                    })
                  }
                />
                {person.name} · {person.role}
              </label>
            ))}
          </div>
        </div>
      )}
      <p className="text-sm text-muted">
        For public release, attach a reviewed public document or a permanent public HTTPS link. An
        unchanged private document cannot be reclassified for public download.
      </p>
      {notice && (
        <p role="status" className="text-sm">
          {notice}
        </p>
      )}
    </fieldset>
  );
}
export function InternalReports() {
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<PublicReport[]>([]);
  const [notice, setNotice] = useState('');
  useEffect(() => {
    fetch('/api/v1/admin/internal-reports')
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error?.message ?? 'Unavailable');
        return d;
      })
      .then((d) => setItems(d.items))
      .catch((e) => setNotice(e.message))
      .finally(() => setLoading(false));
  }, []);
  return (
    <details className="mt-6 rounded-xl border border-line bg-white p-5">
      <summary className="cursor-pointer font-medium">Internal reports shared with you</summary>
      {notice && <p role="alert">{notice}</p>}
      {!loading && !items.length && !notice && (
        <p className="mt-4 text-muted">No approved internal reports have been shared with you.</p>
      )}
      {items.map((report) => (
        <article key={report.slug} className="mt-5 border-t border-line pt-5">
          <p className="font-semibold">{report.title}</p>
          <p className="mt-2 text-sm text-muted">
            {report.periodStart} – {report.periodEnd}
          </p>
          <RichContent document={report.summary} />
          {report.fileId && (
            <a className="button-secondary mt-4" href={`/api/v1/report-files/${report.fileId}`}>
              Download report
            </a>
          )}
        </article>
      ))}
    </details>
  );
}

function ReportFileEvidence({ id }: { id: string }) {
  const [file, setFile] = useState<{
    classification: string;
    source: string;
    creator: string;
    licenceEvidence: string;
  }>();
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    setFile(undefined);
    setError('');
    fetch(`/api/v1/admin/report-files/${id}`)
      .then(async (r) => {
        if (!r.ok) throw new Error('File rights evidence is unavailable.');
        return r.json();
      })
      .then((data) => active && setFile(data))
      .catch((e) => active && setError(e.message));
    return () => {
      active = false;
    };
  }, [id]);
  return (
    <div className="rounded-md border border-line p-4">
      {error && <p role="alert">{error}</p>}
      {file && (
        <>
          <p className="font-medium">Attached document · {file.classification}</p>
          <dl className="mt-3 space-y-2 text-sm">
            <dt>Source</dt>
            <dd className="break-words">{file.source}</dd>
            <dt>Creator</dt>
            <dd>{file.creator}</dd>
            <dt>Distribution rights evidence</dt>
            <dd className="whitespace-pre-wrap break-words">{file.licenceEvidence}</dd>
          </dl>
          <a className="button-secondary mt-4" href={`/api/v1/report-files/${id}`}>
            Review attached document
          </a>
        </>
      )}
    </div>
  );
}
